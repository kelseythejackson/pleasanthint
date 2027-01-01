// The state map: five robots on two shelves, each holding one state and wearing the look that goes with it.
import '../../site/src/styles/fonts.css';
import '../../site/src/scripts/loaders.ts';
import { gaze } from '../../site/src/landing/eyes.ts';
import { robot } from '../../site/src/landing/robot.ts';

// Each loader is held at the moment it reads best. The first place on the top shelf is the title's.
const STATES = [
  { state: 'thinking', time: 0.2, size: 206, column: 1, shelf: 228 },
  { state: 'searching', time: 11.6, size: 236, column: 2, shelf: 228 },
  { state: 'writing', time: 0.35, size: 206, column: 0, shelf: 528 },
  { state: 'done', time: 2, size: 196, column: 1, shelf: 528 },
  { state: 'error', time: 2, size: 196, column: 2, shelf: 528 },
] as const;

const stage = document.querySelector<HTMLElement>('#stage');
const drawing = document.querySelector('#stage > svg');
if (!stage || !drawing) throw new Error('Missing the stage');

const SCALE = 0.78;
const WIDE = 236; // the screen, before scaling
const TALL = 146;
const STAND = 20; // from the screen's end to the bottom of its frame

let art = '';
for (const { state, time, size, column, shelf } of STATES) {
  const middle = (800 / 3) * (column + 0.5);
  const top = shelf - (TALL + STAND) * SCALE;

  const eyes = gaze(
    () => {},
    () => true,
  );
  eyes.look(state);
  const body = robot(eyes.pose, {
    left: -WIDE / 2,
    right: WIDE / 2,
    top: 0,
    bottom: TALL,
    big: false,
  });
  const screen = `<rect x="${-WIDE / 2}" y="0" width="${WIDE}" height="${TALL}" rx="22" fill="var(--pale)" stroke="var(--ink)" stroke-width="2.2"/>`;
  art += `<g transform="translate(${middle} ${top}) scale(${SCALE})">${body}${screen}</g>`;

  // The page is twice the drawing's size.
  const loader = document.createElement('pleasant-hint');
  for (const [name, value] of Object.entries({ state, size, time, decorative: '' })) loader.setAttribute(name, String(value));
  loader.style.left = `${middle * 2 - size / 2}px`;
  loader.style.top = `${(top + (TALL * SCALE) / 2) * 2 - size / 2}px`;
  stage.append(loader);
}
drawing.innerHTML = art;

for (const font of ['800 68px "Big Shoulders"', '400 32px "Atkinson Hyperlegible Next"', '600 37px "Atkinson Hyperlegible Mono"']) {
  if (!(await document.fonts.load(font)).length) throw new Error(`The font didn't load: ${font}`);
}
document.documentElement.dataset.ready = '';
