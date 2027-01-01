// The Dribbble cover: the hero's robot holds up the name and the four states, all standing still.
import '../../site/src/styles/fonts.css';
import '../../site/src/scripts/loaders.ts';
import { robot } from '../../site/src/landing/robot.ts';

const drawing = document.querySelector('#stage > svg');
if (!drawing) throw new Error('Missing the drawing');

// The robot looks straight out. Its measurements are half the page's: they match #screen in cover.html.
drawing.innerHTML = robot({ x: 0, y: 0.1, open: 1, smile: 0, tilt: 0 }, { left: 120, right: 680, top: 210, bottom: 534, big: true });

const font = '800 222px "Big Shoulders"';
if (!(await document.fonts.load(font)).length) throw new Error(`The font didn't load: ${font}`);
document.documentElement.dataset.ready = '';
