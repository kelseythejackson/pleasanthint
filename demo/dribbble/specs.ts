// The closing still: the robot holds the library's facts, beside its type and above its colors.
import '../../site/src/styles/fonts.css';
import '../../site/src/scripts/loaders.ts';
import sizes from '../../site/src/data/sizes.json';
import { gaze } from '../../site/src/landing/eyes.ts';
import { robot } from '../../site/src/landing/robot.ts';

const drawing = document.querySelector('#stage > svg');
const size = document.querySelector('#size');
if (!drawing || !size) throw new Error('Missing the drawing');

// Measured by scripts/sizes.mjs, never typed by hand.
size.textContent = sizes.everything;

const eyes = gaze(
  () => {},
  () => true,
);
eyes.look('done');
// The page is twice the drawing's size.
drawing.innerHTML = robot(eyes.pose, { left: 62, right: 362, top: 126, bottom: 366, big: false });

for (const font of [
  '800 118px "Big Shoulders"',
  '400 32px "Atkinson Hyperlegible Next"',
  '700 46px "Atkinson Hyperlegible Next"',
  '600 36px "Atkinson Hyperlegible Mono"',
]) {
  if (!(await document.fonts.load(font)).length) throw new Error(`The font didn't load: ${font}`);
}
document.documentElement.dataset.ready = '';
