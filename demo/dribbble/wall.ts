// The loader wall: all twelve loaders at their own speeds, with their names, on the robot's screen.
// Their cycles never line up, so just before the loop point each one fades out and starts again, in a wave from the top left.
// The robot shuts its eyes while that happens. Everything else is placed from the time alone.
import '../../site/src/styles/fonts.css';
import '../../site/src/scripts/loaders.ts';
import { robot } from '../../site/src/landing/robot.ts';
import { allLoaders } from '../../src/loaders';

const LOOP = 10;
const WAVE = 9.1; // when the first loader starts to fade
const STAGGER = 0.06; // and how much later each step to the right or down follows
const OUT = 0.18;
const IN = 0.24;

const $ = <T extends Element = HTMLElement>(selector: string): T => {
  const el = document.querySelector<T>(selector);
  if (!el) throw new Error(`Missing ${selector}`);
  return el;
};
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x));

const cells = allLoaders.map(({ type, name }, i) => {
  const figure = document.createElement('figure');
  const holder = document.createElement('span');
  const caption = document.createElement('figcaption');
  caption.textContent = name;
  figure.append(holder, caption);
  $('#wall').append(figure);
  return { type, holder, restarts: WAVE + OUT + STAGGER * ((i % 4) + Math.floor(i / 4)), old: true };
});

function mount(holder: HTMLElement, type: string): void {
  const loader = document.createElement('pleasant-hint');
  for (const [name, value] of Object.entries({ type, size: '86', decorative: '' })) loader.setAttribute(name, value);
  holder.replaceChildren(loader);
}
for (const { holder, type } of cells) mount(holder, type);

// Where the robot looks, and when it gets there: along the wall, a row at a time.
const LOOKS: [at: number, x: number, y: number][] = [
  [0, 0, 0.35],
  [1.2, -0.42, 0.2],
  [2.9, 0.42, 0.2],
  [4.6, -0.36, 0.42],
  [6.3, 0.36, 0.42],
  [8, 0, 0.35],
];
const GLANCE = 0.4;

function draw(t: number): void {
  const at = LOOKS.findLastIndex(([from]) => t >= from);
  const [from, x, y] = LOOKS[at];
  const [, wasX, wasY] = LOOKS[Math.max(0, at - 1)];
  const p = smooth((t - from) / GLANCE);
  const shut = smooth((t - WAVE) / 0.16) - smooth((t - WAVE - 0.5) / 0.2);
  $('#stage > svg').innerHTML = robot(
    { x: wasX + (x - wasX) * p, y: wasY + (y - wasY) * p, open: 1 - shut, smile: 0, tilt: 0 },
    { left: 114, right: 686, top: 168, bottom: 560, big: true },
  );
}

const start = Number(new URLSearchParams(location.search).get('from') ?? 0);

function scene(t: number): void {
  for (const cell of cells) {
    const since = t - cell.restarts;
    if (since < -OUT) cell.old = true;
    else if (since >= 0 && cell.old) {
      cell.old = false;
      mount(cell.holder, cell.type);
    }
    cell.holder.style.opacity = String(since < 0 ? clamp(-since / OUT) : clamp(since / IN));
  }
  draw(t);
}

const font = '600 29px "Big Shoulders"';
if (!(await document.fonts.load(font)).length) throw new Error(`The font didn't load: ${font}`);

let began: number | undefined;
const frame = (now: number) => {
  began ??= now;
  scene((start + (now - began) / 1000) % LOOP);
  requestAnimationFrame(frame);
};
requestAnimationFrame(frame);
document.documentElement.dataset.ready = '';
