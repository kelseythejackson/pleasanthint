// One loader, themed three ways: its color, its size, then a light page turning dark and back.
// Tide repeats every 1.3 seconds, so a loop of exactly eight repeats closes without a cut. Everything is placed from the time alone.
import '../../site/src/styles/fonts.css';
import '../../site/src/scripts/loaders.ts';
import { gaze } from '../../site/src/landing/eyes.ts';
import { robot } from '../../site/src/landing/robot.ts';

const LOOP = 8 * 1.3;
const TURN = LOOP / 3; // each of color, size and theme
const BEFORE = 0.4; // the video starts this long into the color part, so its first frame is a full picture
const CHANGE = 0.32;
const DUSK = 0.2; // light and dark change faster, so the grays between them barely show
const BIG = 180;

// The site's colors, light and dark, as in DESIGN.md.
const COLORS = {
  ink: ['#3f5a4c', '#c3d6c8'],
  tint: ['#b7cbbb', '#52695a'],
  live: ['#47687f', '#a3c2d6'],
  pale: ['#e2eaf0', '#27333c'],
  paper: ['#fbf8f3', '#1f1c19'],
  figure: ['#f1ebe0', '#28241f'],
  dot: ['#d3c8b6', '#3d3831'],
  'on-ink': ['#ffffff', '#1f1c19'],
} as const;

interface Look {
  at: number;
  code: string;
  color?: string;
  size?: number;
  dark?: boolean;
  eyes?: 'thinking' | 'searching' | 'writing' | 'done';
}
const LOOKS: Look[] = [
  { at: 0, code: 'color="currentColor"' },
  { at: 1, code: 'color="#a8492a"', color: '#a8492a' },
  { at: 1.8, code: 'color="rebeccapurple"', color: 'rebeccapurple' },
  { at: 2.6, code: 'color="var(--brand)"', color: 'var(--brand)' },
  { at: TURN, code: `size="${BIG}"` },
  { at: TURN + 0.8, code: 'size="40"', size: 40, eyes: 'searching' },
  { at: TURN + 1.65, code: 'size="96"', size: 96 },
  { at: TURN + 2.5, code: `size="${BIG}"` },
  { at: 2 * TURN, code: 'data-theme="light"' },
  { at: 2 * TURN + 0.7, code: 'data-theme="dark"', dark: true, eyes: 'done' },
  { at: 2 * TURN + 2.6, code: 'data-theme="light"' },
];

const $ = <T extends Element = HTMLElement>(selector: string): T => {
  const el = document.querySelector<T>(selector);
  if (!el) throw new Error(`Missing ${selector}`);
  return el;
};
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x));
const mix = (from: string, to: string, p: number) =>
  p <= 0 || from === to ? from : p >= 1 ? to : `color-mix(in srgb, ${to} ${(p * 100).toFixed(2)}%, ${from})`;

const stage = $('#stage');
const loader = $('pleasant-hint');
const code = $('#code');
const drawing = $<SVGSVGElement>('#stage > svg');
const keys = [...document.querySelectorAll<HTMLElement>('#foot i')];
const set = (name: string, value: string) => {
  if (loader.getAttribute(name) !== value) loader.setAttribute(name, value);
};

const eyes = gaze(draw);
function draw(): void {
  drawing.innerHTML = robot(eyes.pose, { left: 120, right: 680, top: 169, bottom: 474, big: true });
}

function scene(t: number): void {
  // The sliver added keeps rounding from putting a change a frame early on one pass and not the next.
  const s = (t + BEFORE + 0.0001) % LOOP;
  const index = LOOKS.findLastIndex(({ at }) => s >= at);
  const look = LOOKS[index];
  const last = LOOKS[(index + LOOKS.length - 1) % LOOKS.length];
  const since = s - look.at;
  const p = smooth(since / CHANGE);

  set('color', mix(last.color ?? 'currentColor', look.color ?? 'currentColor', p));
  const [from, to] = [last.size ?? BIG, look.size ?? BIG];
  set('size', (from + (to - from) * p).toFixed(2));

  const night = smooth(since / DUSK);
  const dark = (last.dark ? 1 - night : 0) + (look.dark ? night : 0);
  for (const [name, [byDay, byNight]] of Object.entries(COLORS)) stage.style.setProperty(`--${name}`, mix(byDay, byNight, dark));

  // The old code goes before the new one comes, so the two are never read together.
  const same = last.code === look.code;
  const swapping = since < 0.08 && !same;
  code.textContent = swapping ? last.code : look.code;
  code.style.opacity = String(same ? 1 : swapping ? 1 - since / 0.08 : clamp((since - 0.08) / 0.14));

  const now = Math.floor(s / TURN);
  const chosen = clamp((s - now * TURN) / 0.12);
  keys.forEach((key, i) => {
    key.style.opacity = String(i === now ? chosen : i === (now + 2) % 3 ? 1 - chosen : 0);
  });
  eyes.look(look.eyes ?? 'writing');
  draw();
}

for (const font of ['800 36px "Big Shoulders"', '600 33px "Atkinson Hyperlegible Mono"']) {
  if (!(await document.fonts.load(font)).length) throw new Error(`The font didn't load: ${font}`);
}

const start = Number(new URLSearchParams(location.search).get('from') ?? 0);
let began: number | undefined;
const frame = (now: number) => {
  began ??= now;
  scene((start + (now - began) / 1000) % LOOP);
  requestAnimationFrame(frame);
};
requestAnimationFrame(frame);
document.documentElement.dataset.ready = '';
