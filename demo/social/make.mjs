// Saves the social mockups: four images (PNG), three GIFs with an MP4 of each, and a tall MP4, all in this folder.
//   node demo/social/make.mjs                → everything
//   node demo/social/make.mjs headline       → og-headline.png, and the same picture as the site's share image, site/public/og.png
//   node demo/social/make.mjs wall code      → only these
//   node demo/social/make.mjs --mp4          → only the MP4s
//   node demo/social/make.mjs --stills <dir> → a few frames of each GIF as PNGs, for a quick look
// Needs ffmpeg on the PATH, and Chrome (set CHROME_PATH, or install Playwright's Chromium).
// The GIFs and MP4s run on the same stepped clock as demo/dribbble/record.mjs, so timing never depends on the computer.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { copyFileSync, mkdtempSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { chromium } from '@playwright/test';
import { createServer } from 'vite';

const FPS = 60; // the clock's steps
const GIF_FPS = 20; // GIF timing is in hundredths of a second
const MP4_FPS = 30; // what Instagram plays
const LEAD = 3; // seconds played before recording, so the first frame carries on from the last
const SCALE = 1.5;
const IMAGES = ['headline', 'versus', 'loaders', 'code'];
// `seconds` is `loop` in social.ts; `stills` are the moments worth a look.
const GIFS = {
  answer: { width: 800, height: 450, mp4Scale: 2.4, seconds: 11, stills: [0, 2, 4, 5, 7.3, 9, 10.2] },
  reel: { width: 720, height: 1280, mp4Only: true, seconds: 11, stills: [0, 2, 4, 5, 7.3, 9, 10.2] },
  comparison: { width: 720, height: 720, seconds: 12, stills: [0, 3.5, 5.6, 7.5, 10, 11.8] },
  wall: { width: 720, height: 720, seconds: 8, stills: [0, 1.5, 3, 5, 7.3] },
};
const here = fileURLToPath(new URL('.', import.meta.url));
const { positionals, values } = parseArgs({ allowPositionals: true, options: { stills: { type: 'string' }, mp4: { type: 'boolean' } } });
const names = positionals.length ? positionals : [...(values.mp4 ? [] : IMAGES), ...Object.keys(GIFS)];
for (const name of names) if (!IMAGES.includes(name) && !GIFS[name]) throw new Error(`There's no "${name}" scene.`);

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

const server = await createServer({
  root: here,
  configFile: join(here, '../dribbble/vite.config.ts'),
  logLevel: 'error',
  server: { port: 5184 },
});
await server.listen();
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ['--disable-frame-rate-limit', '--disable-gpu-vsync'],
});

async function open(name, width, height, { more = '', clock = false, scale = SCALE } = {}) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale, reducedMotion: 'no-preference' });
  const problems = [];
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('console', (m) => m.type() === 'error' && problems.push(m.text()));
  if (clock) await page.addInitScript(installClock);
  await page.goto(`${server.resolvedUrls.local[0]}?scene=${name}${more}`);
  await page.waitForSelector('html[data-ready]', { state: 'attached', timeout: 10_000 }).catch(() => problems.push("The page didn't finish loading."));
  if (problems.length) throw new Error(`${name} reported errors:\n${problems.join('\n')}`);
  return { page, problems };
}

async function image(name) {
  const { page } = await open(name, 800, 420);
  const path = join(here, `og-${name}.png`);
  await page.waitForTimeout(300);
  await page.screenshot({ path });
  if (name === 'headline') copyFileSync(path, join(here, '../../site/public/og.png'));
  await page.close();
  return path;
}

async function moving(name, mp4) {
  const { width, height, seconds, stills, mp4Scale: scale } = GIFS[name];
  const { page, problems } = await open(name, width, height, { more: `&from=${seconds - LEAD}`, clock: true, ...(mp4 && { scale }) });
  let tick = 0;
  const step = () => page.evaluate((ms) => window.stepTo(ms), (tick++ * 1000) / FPS);
  for (let i = 0; i < LEAD * FPS; i++) await step();
  const every = FPS / (mp4 ? MP4_FPS : GIF_FPS);
  const frames = [];
  for (let i = 0; i <= seconds * FPS; i++) {
    await step();
    if (i % every) continue;
    const at = i / FPS;
    if (values.stills && !stills.includes(at) && at !== seconds) continue;
    frames.push(await page.screenshot(values.stills ? { path: join(values.stills, `${name}-${at}.png`) } : {}));
  }
  if (problems.length) throw new Error(`${name} reported errors:\n${problems.join('\n')}`);
  // One frame past the end is the first frame again, so it's checked and left out.
  const last = frames.pop();
  const off = await page.evaluate(biggestDifference, [frames[0], last].map((b) => `data:image/png;base64,${b.toString('base64')}`));
  await page.close();
  if (off > 2) throw new Error(`${name} doesn't loop: the frame after the last is up to ${off} of 255 levels away from the first.`);
  if (values.stills) return `${name}: loops (${off})`;

  if (mp4) {
    const path = join(here, `social-${name}.mp4`);
    // BT.709, the color space players assume for HD, converted properly and labeled, so the greens and blues match the site.
    const options =
      '-vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setsar=1 -c:v libx264 -preset slow -crf 14 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -movflags +faststart -an';
    await encode(frames, MP4_FPS, [...options.split(' '), path]);
    return path;
  }

  const dir = mkdtempSync(join(tmpdir(), 'pleasanthint-social-'));
  const palette = join(dir, 'palette.png');
  const path = join(here, `social-${name}.gif`);
  await encode(frames, GIF_FPS, ['-vf', 'palettegen=max_colors=192:stats_mode=full', '-frames:v', '1', palette]);
  await encode(frames, GIF_FPS, ['-i', palette, '-lavfi', 'paletteuse=dither=none:diff_mode=rectangle', '-loop', '0', path]);
  rmSync(dir, { recursive: true, force: true });
  return path;
}

try {
  const made = [];
  // The GIFs, then the MP4s: all at once would be six recordings side by side.
  if (!values.mp4) made.push(...(await Promise.all(names.filter((name) => values.stills || !GIFS[name]?.mp4Only).map((name) => (GIFS[name] ? moving(name, false) : image(name))))));
  if (!values.stills) made.push(...(await Promise.all(names.filter((name) => GIFS[name]).map((name) => moving(name, true)))));
  for (const path of made) console.log(values.stills && !path.startsWith('/') ? path : `wrote ${path} (${Math.round(statSync(path).size / 1000)} kB)`);
} finally {
  await browser.close();
  await server.close();
}
