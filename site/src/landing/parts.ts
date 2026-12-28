// The accessibility figure's drawing: the same robot seen from the side, with its screen in four parts that slide apart.
// Isometric paper: u runs right and down along the face, v runs down, n comes out of the face towards the reader.
// The parts are drawn once, when the site is built; opened.ts moves them.
import { INK, PALE, PAPER, TINT } from './ink.ts';

export const TILT = 0.866;
/** Half the width and height of the robot's screen, and of the two parts inside it. */
export const FRAME = { w: 150, h: 112 };
export const PART = { w: 116, h: 80 };

export const iso = (u: number, v: number, n = 0): [number, number] => [(u - n) * TILT, (u + n) * 0.5 + v];

const FACE = `matrix(${TILT},.5,0,1,0,0)`;
const { w: W, h: H } = FRAME;
const { w: PW, h: PH } = PART;

const box = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`;
const disc = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const at = (n: number) => `matrix(${TILT},.5,0,1,${(-n * TILT).toFixed(2)},${(n * 0.5).toFixed(2)})`;
const range = (length: number, make: (i: number) => string) => Array.from({ length }, (_, i) => make(i)).join('');

/** Gives a flat shape a thickness: it's stamped along its depth, outlines first, then the side color on top. */
const solid = (d: string, deep: number) => {
  const n = Math.max(2, Math.ceil(deep / 1.5));
  const stamps = range(n + 1, (i) => `<path transform="${at(-deep + (i * deep) / n)}" d="${d}"/>`);
  return `<g stroke="${INK}" stroke-width="3.6" fill="${INK}">${stamps}</g><g fill="${TINT}">${stamps}</g><path transform="${at(0)}" d="${d}" fill="${PAPER}" stroke="${INK}" stroke-width="1.8"/>`;
};
const flat = (d: string, fill = 'none', width = 1.6, more = '') =>
  `<path transform="${FACE}" d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
const move = (n: number, inner: string) => `<g transform="translate(${(-n * TILT).toFixed(1)} ${(n * 0.5).toFixed(1)})">${inner}</g>`;
const screws = (w: number, h: number, r = 5) =>
  [
    [-w, -h],
    [w, -h],
    [-w, h],
    [w, h],
  ]
    .map(([x, y]) => flat(disc(x, y, r), PAPER) + flat(`M${x - 3} ${y}h6`))
    .join('');
const ear = (u: number, v: number, n: number, fill: string) => {
  const [x, y] = iso(u, v, n);
  const slice = (d: number, f: string) => {
    const cx = (x + d * TILT).toFixed(1);
    const cy = (y + d * 0.5).toFixed(1);
    return `<ellipse cx="${cx}" cy="${cy}" rx="18.7" ry="26" transform="rotate(14 ${cx} ${cy})" fill="${f}" stroke="${INK}" stroke-width="1.8"/>`;
  };
  return range(6, (i) => slice(i * 2, TINT)) + slice(12, fill);
};
const aerial = (() => {
  const [x, y] = iso(0, -H - 88, -80);
  const line = `stroke="${INK}" stroke-width="1.8"`;
  return `<g transform="translate(${x.toFixed(1)} ${y})"><ellipse cy="2" rx="17" ry="8" fill="${TINT}" ${line}/><path d="M-3 1V-34h6V1" fill="${PAPER}" ${line}/><circle cy="-44" r="13" fill="${TINT}" ${line}/><path d="M-6 -47q2-5 6-6" fill="none" stroke="${PAPER}" stroke-width="3" stroke-linecap="round"/></g>`;
})();

const EARS = -H - 24;
const fingers = (x: number) => range(3, (i) => solid(box(x, -14 + i * 27, 36, 24, 12), 8));

/** The robot and the back of its screen. */
export const body = [
  ear(-122, EARS, -80, TINT),
  move(
    -46,
    `${solid(box(-108, -H - 88, 216, 150, 44), 70)}${flat(box(-88, -H - 71, 176, 116, 30), PALE)}<g data-eyes transform="${FACE}" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"></g>`,
  ),
  ear(108, EARS, -80, PAPER),
  aerial,
  solid(box(-W, -H, W * 2, H * 2, 56), 40),
  flat(box(-W + 16, -H + 16, W * 2 - 32, H * 2 - 32, 44), PALE),
  flat(box(-W + 30, -H + 30, W * 2 - 60, H * 2 - 60, 34), PAPER),
  screws(W - 42, H - 42, 6),
  flat('M-70 -20h60v40h40v30M-70 20h30M60 -40v50h20'),
  flat(disc(-70, -20, 5), TINT),
  flat(disc(-70, 20, 5), TINT),
  flat(disc(60, -40, 5), TINT),
  flat(box(-16, -58, 44, 30, 4), TINT),
  move(8, fingers(-W - 28) + fingers(W - 8)),
].join('');

const plate = box(-PW, -PH, PW * 2, PH * 2, 38);
const card = solid(plate, 10) + screws(PW - 20, PH - 20);

/** Announcements: rings, like a speaker. They fill as a change is spoken. */
export const voice = `${card}${flat(disc(0, 0, 48), PALE, 1.6, 'class="ring-3"')}${flat(disc(0, 0, 33), PAPER, 1.6, 'class="ring-2"')}${flat(disc(0, 0, 18), PALE, 1.6, 'class="ring-1"')}${flat(disc(0, 0, 8), INK)}`;

/** Reduced motion: a pause sign. It fills when reduced motion is on. */
export const still = `${card}${flat(disc(0, 0, 50), PALE, 1.6, 'class="ring-3"')}${flat(box(-20, -24, 13, 48, 3), PAPER, 1.6, 'class="ring-2"')}${flat(box(7, -24, 13, 48, 3), PAPER, 1.6, 'class="ring-2"')}`;

/** The front of the screen, behind the loader. */
export const panel = solid(plate, 10);

const opening = box(-PW + 8, -PH + 6, PW * 2 - 16, PH * 2 - 12, 34);
/** The screen's front frame and glass, over the loader. */
export const glass = (() => {
  const d = box(-W + 10, -H + 10, W * 2 - 20, H * 2 - 20, 48) + opening;
  const ring = (fill: string, more = '') =>
    range(12, (i) => `<path transform="${at(-16 + (i * 16) / 11)}" d="${d}" fill-rule="evenodd" fill="${fill}" ${more}/>`);
  const frame = `${ring(INK, `stroke="${INK}" stroke-width="3.6"`)}${ring(TINT)}<path transform="${at(0)}" d="${d}" fill-rule="evenodd" fill="${PAPER}" stroke="${INK}" stroke-width="1.8"/>${screws(W - 32, H - 30)}`;
  return move(18, frame) + move(20, flat(opening, 'rgb(214 226 217 / .25)', 1.8) + flat('M-88 -30Q-86 -54 -60 -56M-90 -14v4', 'none', 3));
})();

/** Where its eyes go, on the face: the middle, the height, the gap and the radius. */
export const EYES = [0, -H - 36, 42, 20] as const;
