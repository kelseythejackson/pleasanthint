// Four loaders with full motion, beside the versions people see when their system asks for less of it.
// The calm ones fade every 2.6 seconds, so three fades close the loop. The moving ones never line up, so just before
// the loop point they fade out and start again, as on the loader wall. Everything else is placed from the time alone.
import '../../site/src/styles/fonts.css';
import '../../site/src/scripts/loaders.ts';
import { robot } from '../../site/src/landing/robot.ts';

const LOOP = 3 * 2.6;
const WAVE = 6.9; // when the first moving loader starts to fade
const STAGGER = 0.06;
const OUT = 0.18;
const IN = 0.24;
const TYPES = ['breath', 'murmur', 'tide', 'orbit'];

const $ = <T extends Element = HTMLElement>(selector: string): T => {
  const el = document.querySelector<T>(selector);
  if (!el) throw new Error(`Missing ${selector}`);
  return el;
};
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x));

function mount(holder: HTMLElement, type: string, calm: boolean): void {
  const loader = document.createElement('pleasant-hint');
  for (const [name, value] of Object.entries({ type, size: '112', decorative: '', 'reduced-motion': String(calm) }))
    loader.setAttribute(name, value);
  holder.replaceChildren(loader);
}

const [full, reduced] = document.querySelectorAll<HTMLElement>('.half');
const moving = TYPES.map((type, i) => {
  const holder = document.createElement('span');
  full.append(holder);
  mount(holder, type, false);
  const still = document.createElement('span');
  reduced.append(still);
  mount(still, type, true);
  return { type, holder, restarts: WAVE + OUT + STAGGER * i, old: true };
});

// The robot watches the busy side, then the calm one, which makes it smile.
const LOOKS: [at: number, x: number, y: number, smile: number][] = [
  [0, -0.42, 0.3, 0],
  [2.2, 0.42, 0.3, 0],
  [3.3, 0.42, 0.3, 1],
  [5.8, -0.42, 0.3, 0],
];
const GLANCE = 0.46;

function draw(s: number): void {
  const index = LOOKS.findLastIndex(([at]) => s >= at);
  const [at, x, y, smile] = LOOKS[index];
  const [, wasX, wasY, wasSmile] = LOOKS[(index + LOOKS.length - 1) % LOOKS.length];
  const p = smooth((s - at) / GLANCE);
  // The lids shut before the eyes smile, and the smile goes before they open.
  const first = smooth((s - at) / (GLANCE * 0.6));
  const second = smooth((s - at - GLANCE * 0.4) / (GLANCE * 0.6));
  const happy = wasSmile + (smile - wasSmile) * (smile > wasSmile ? second : first);
  const lids = wasSmile + (smile - wasSmile) * (smile > wasSmile ? first : second);
  const shut = smooth((s - WAVE) / 0.14) - smooth((s - WAVE - 0.3) / 0.18);
  $('#stage > svg').innerHTML = robot(
    { x: wasX + (x - wasX) * p, y: wasY + (y - wasY) * p, open: (1 - lids) * (1 - shut), smile: happy, tilt: 0 },
    { left: 120, right: 680, top: 163, bottom: 462, big: true },
  );
}

function scene(t: number): void {
  // The sliver added keeps rounding from putting a change a frame early on one pass and not the next.
  const s = (t + 0.0001) % LOOP;
  for (const cell of moving) {
    const since = s - cell.restarts;
    if (since < -OUT) cell.old = true;
    else if (since >= 0 && cell.old) {
      cell.old = false;
      mount(cell.holder, cell.type, false);
    }
    cell.holder.style.opacity = String(since < 0 ? clamp(-since / OUT) : clamp(since / IN));
  }
  draw(s);
}

for (const font of ['800 40px "Big Shoulders"', '400 21px "Atkinson Hyperlegible Next"']) {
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
