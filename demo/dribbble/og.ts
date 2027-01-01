// The social image: the name and what it's for, beside the robot holding the four states.
import '../../site/src/styles/fonts.css';
import '../../site/src/scripts/loaders.ts';
import { robot } from '../../site/src/landing/robot.ts';

const drawing = document.querySelector('#stage > svg');
if (!drawing) throw new Error('Missing the drawing');

// The page is 1.5 times the drawing's size. The robot looks toward the words.
drawing.innerHTML = robot({ x: -0.4, y: 0.05, open: 1, smile: 0, tilt: 0 }, { left: 484, right: 740, top: 130, bottom: 352, big: false });

for (const font of ['800 92px "National Park"', '430 38px "Literata"']) {
  if (!(await document.fonts.load(font)).length) throw new Error(`The font didn't load: ${font}`);
}
document.documentElement.dataset.ready = '';
