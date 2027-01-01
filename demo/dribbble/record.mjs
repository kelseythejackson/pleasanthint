// Renders a Dribbble video to an MP4, one frame at a time.
//   node demo/dribbble/record.mjs                       → demo/dribbble/pleasanthint-hero.mp4
//   node demo/dribbble/record.mjs wall                  → demo/dribbble/pleasanthint-loader-wall.mp4
//   node demo/dribbble/record.mjs comparison            → demo/dribbble/pleasanthint-comparison.mp4
//   node demo/dribbble/record.mjs context               → demo/dribbble/pleasanthint-context.mp4
//   node demo/dribbble/record.mjs theming               → demo/dribbble/pleasanthint-theming.mp4
//   node demo/dribbble/record.mjs calm                  → demo/dribbble/pleasanthint-reduced-motion.mp4
//   node demo/dribbble/record.mjs --gif                 → .github/readme-hero.gif, for the README
//   node demo/dribbble/record.mjs wall --stills <dir>   → a few PNGs instead, for a quick look
// Needs ffmpeg on the PATH, and Chrome (set CHROME_PATH, or install Playwright's Chromium).
//
// The page runs on a clock this script moves by exactly 1/60 s per frame, so nothing depends on how fast the computer is.
// The clock covers requestAnimationFrame, timers and CSS animations: everything the loaders use to move and cross-fade.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { chromium } from '@playwright/test';
import { createServer } from 'vite';

const FPS = 60;
// `seconds` is LOOP in each scene's script; `stills` are the moments worth a look.
const SCENES = {
  hero: { page: '', file: 'pleasanthint-hero.mp4', seconds: 12, stills: [0, 1.2, 2.4, 4, 5.6, 7, 8.7, 10, 11.25, 11.45, 11.65, 11.98] },
  wall: { page: 'wall.html', file: 'pleasanthint-loader-wall.mp4', seconds: 10, stills: [0, 1.4, 3.2, 5, 7, 8.8, 9.2, 9.35, 9.5, 9.7, 9.85] },
  comparison: { page: 'comparison.html', file: 'pleasanthint-comparison.mp4', seconds: 12.5, stills: [0, 1.5, 2.6, 4, 5.4, 5.65, 7.5, 9.3, 9.65, 11, 11.85, 12.1] },
  context: { page: 'context.html', file: 'pleasanthint-context.mp4', seconds: 13.5, stills: [0, 1.6, 3.2, 4.12, 4.9, 6.3, 7.9, 8.65, 9.6, 10.42, 11.8, 13.15] },
  theming: { page: 'theming.html', file: 'pleasanthint-theming.mp4', seconds: 10.4, stills: [0, 1.1, 1.9, 2.8, 3.5, 4.5, 5.3, 6.3, 7.33, 8.4, 9.23, 10.2] },
  calm: { page: 'calm.html', file: 'pleasanthint-reduced-motion.mp4', seconds: 7.8, stills: [0, 0.8, 1.6, 2.4, 3.4, 4.2, 5, 6, 7, 7.15, 7.4, 7.6] },
};
const LEAD = 1; // seconds played before recording, so the first frame carries on from the last
const here = fileURLToPath(new URL('.', import.meta.url));
const { positionals, values } = parseArgs({ allowPositionals: true, options: { stills: { type: 'string' }, gif: { type: 'boolean' } } });
const name = positionals[0] ?? 'hero';
if (!SCENES[name]) throw new Error(`There's no "${name}" scene. Choose one of: ${Object.keys(SCENES).join(', ')}.`);
const { page: path, file, seconds: SECONDS, stills: moments } = SCENES[name];
const { stills, gif } = values;
if (gif && name !== 'hero') throw new Error('Only the hero is made into a GIF.');
const out = gif ? join(here, '../../.github/readme-hero.gif') : join(here, file);
const STILLS = moments.map((s) => Math.round(s * FPS));

const GIF_FPS = 20;
const GIF_CROP = 'crop=1600:1120:0:80';

/** Sends the frames to ffmpeg, in order. */
async function encode(frames, fps, options) {
  const encoder = spawn('ffmpeg', [...`-y -loglevel error -f image2pipe -c:v png -r ${fps} -i -`.split(' '), ...options], {
    stdio: ['pipe', 'inherit', 'inherit'],
  });
  const closed = once(encoder, 'close');
  for (const png of frames) if (!encoder.stdin.write(png)) await once(encoder.stdin, 'drain');
  encoder.stdin.end();
  const [code] = await closed;
  if (code !== 0) throw new Error(`ffmpeg stopped with code ${code}`);
}

function installClock() {
  const realFrame = window.requestAnimationFrame.bind(window);
  let now = 0;
  let id = 0;
  let frames = new Map();
  const timers = new Map();
  const seen = new Map(); // each CSS animation, and when it began
  performance.now = () => now;
  window.requestAnimationFrame = (fn) => {
    frames.set(++id, fn);
    return id;
  };
  window.cancelAnimationFrame = (n) => frames.delete(n);
  window.setTimeout = (fn, ms = 0, ...args) => {
    timers.set(++id, { at: now + ms, run: () => fn(...args) });
    return id;
  };
  window.clearTimeout = (n) => timers.delete(n);

  const settle = () => new Promise((done) => realFrame(() => realFrame(done)));
  window.stepTo = async (ms) => {
    now = ms;
    for (const [key, timer] of [...timers]) {
      if (timer.at > now) continue;
      timers.delete(key);
      timer.run();
    }
    const due = frames;
    frames = new Map();
    for (const fn of due.values()) fn(now);
    // The loaders' own animations are inside their shadow roots, which document.getAnimations() leaves out.
    const roots = [document, ...[...document.querySelectorAll('pleasant-hint')].map((el) => el.shadowRoot)];
    const live = new Set(roots.flatMap((root) => root?.getAnimations() ?? []));
    for (const animation of live) {
      if (!seen.has(animation)) {
        animation.pause();
        seen.set(animation, now);
      }
      const end = Number(animation.effect.getComputedTiming().endTime);
      const at = now - seen.get(animation);
      if (at >= end) animation.finish();
      else animation.currentTime = at;
    }
    for (const animation of seen.keys()) if (!live.has(animation)) seen.delete(animation);
    await settle(); // a real frame, so canvases that just appeared are noticed and everything is painted
  };
}

/** The most any color channel differs between two pictures. Chrome can round the same picture a level differently, so 1 or 2 is nothing. */
async function biggestDifference(urls) {
  const [a, b] = await Promise.all(
    urls.map(async (url) => {
      const image = new Image();
      image.src = url;
      await image.decode();
      const canvas = new OffscreenCanvas(image.width, image.height).getContext('2d');
      canvas.drawImage(image, 0, 0);
      return canvas.getImageData(0, 0, image.width, image.height).data;
    }),
  );
  let most = 0;
  for (let i = 0; i < a.length; i++) most = Math.max(most, Math.abs(a[i] - b[i]));
  return most;
}

const server = await createServer({ root: here, configFile: join(here, 'vite.config.ts'), logLevel: 'error', server: { port: 5182 } });
await server.listen();
// Without the frame-rate limit, Chrome paints each frame as soon as it's ready instead of waiting for the screen.
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ['--disable-frame-rate-limit', '--disable-gpu-vsync'],
});

const total = SECONDS * FPS;
const problems = [];

/** Plays the scene in a page of its own, and returns pictures of frames `from` up to, but not including, `to`. */
async function capture(from, to) {
  const page = await browser.newPage({ viewport: { width: 800, height: 600 }, deviceScaleFactor: 2, reducedMotion: 'no-preference' });
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('console', (m) => m.type() === 'error' && problems.push(m.text()));
  await page.addInitScript(installClock);
  await page.goto(`${server.resolvedUrls.local[0]}${path}?from=${SECONDS - LEAD}`);
  await page.waitForSelector('html[data-ready]', { state: 'attached' });

  let tick = 0;
  const step = () => page.evaluate((ms) => window.stepTo(ms), (tick++ * 1000) / FPS);
  for (let i = 0; i < LEAD * FPS; i++) await step();
  const frames = [];
  for (let i = 0; i < to; i++) {
    await step();
    if (i < from || (stills && !STILLS.includes(i) && i !== total)) continue;
    frames.push(await page.screenshot({ type: 'png', ...(stills && { path: join(stills, `${String(i).padStart(4, '0')}.png`) }) }));
  }
  await page.close();
  return frames;
}

try {
  // One frame past the end is the first frame again, so it's checked and left out of the video.
  // Every page plays the same clock from the start, so the parts fit together exactly. Quick looks need only one.
  const parts = stills ? 1 : 3;
  const edge = (n) => Math.round(((total + 1) * n) / parts);
  const frames = (await Promise.all(Array.from({ length: parts }, (_, n) => capture(edge(n), edge(n + 1))))).flat();
  if (problems.length) throw new Error(`The page reported errors:\n${problems.join('\n')}`);

  const last = frames.pop();
  const page = await browser.newPage();
  const off = await page.evaluate(biggestDifference, [frames[0], last].map((b) => `data:image/png;base64,${b.toString('base64')}`));
  if (off > 2) throw new Error(`The loop doesn't close: the frame after the last is up to ${off} of 255 levels away from the first.`);
  console.log(`the loop closes (biggest difference: ${off} of 255 levels)`);

  if (!stills) {
    if (frames.length !== total) throw new Error(`Expected ${total} frames, but got ${frames.length}.`);
    if (gif) {
      // 20 frames a second, as GIF timing is in hundredths of a second. The empty strip above the robot is left out.
      const dir = mkdtempSync(join(tmpdir(), 'pleasanthint-gif-'));
      const palette = join(dir, 'palette.png');
      const few = frames.filter((_, i) => i % (FPS / GIF_FPS) === 0);
      await encode(few, GIF_FPS, ['-vf', `${GIF_CROP},palettegen=max_colors=192:stats_mode=full`, '-frames:v', '1', palette]);
      await encode(few, GIF_FPS, ['-i', palette, '-lavfi', `${GIF_CROP}[x];[x][1:v]paletteuse=dither=none:diff_mode=rectangle`, '-loop', '0', out]);
      rmSync(dir, { recursive: true, force: true });
    } else {
      // BT.709, the color space players assume for HD, converted properly and labeled, so the greens and blues match the site.
      const options =
        '-vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setsar=1 -c:v libx264 -preset slow -crf 14 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -movflags +faststart -an';
      await encode(frames, FPS, [...options.split(' '), out]);
    }
    console.log(`wrote ${out}`);
  }
} finally {
  await browser.close();
  await server.close();
}
