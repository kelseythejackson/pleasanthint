// The Dribbble hero: the landing page's robot answers one question, from thinking to done, then starts again.
// Everything is placed from the time alone, so the last frame leads into the first and every recording is the same.
import '../../site/src/styles/fonts.css';
import '../../site/src/scripts/loaders.ts';
import { gaze } from '../../site/src/landing/eyes.ts';
import { robot } from '../../site/src/landing/robot.ts';

type Step = 'thinking' | 'searching' | 'writing' | 'done';

const LOOP = 12;
// When each state begins, in seconds. Thinking begins just before the loop point, so the first frame is already a full picture.
const STEPS: [Step, number, string][] = [
  ['searching', 2.3, 'Searching'],
  ['writing', 5.4, 'Writing'],
  ['done', 8.6, 'Done'],
  ['thinking', 11.35, 'Thinking'],
];
const ANSWER = 'The quietest is upstairs in the bookshop, five minutes away.'.split(' ');
const CLOSED = 222; // the screen's height with only the question and the status
const OPEN = 314; // and with the answer

const $ = <T extends Element = HTMLElement>(selector: string): T => {
  const el = document.querySelector<T>(selector);
  if (!el) throw new Error(`Missing ${selector}`);
  return el;
};
const drawing = $<SVGSVGElement>('#stage > svg');
const chat = $('#chat');
const cue = $('#cue');
const question = $('#question');
const answer = $('#answer');

const clamp = (x: number) => Math.min(1, Math.max(0, x));
/** 0 before `from`, 1 after `from + lasts`, easing out between them. */
const ramp = (t: number, from: number, lasts: number) => 1 - (1 - clamp((t - from) / lasts)) ** 3;

const labels = STEPS.map(([, , words]) => {
  const b = document.createElement('b');
  b.textContent = words;
  $('#says').append(b);
  return b;
});
const words = ANSWER.map((word) => {
  const span = document.createElement('span');
  span.textContent = word;
  answer.append(span, ' ');
  return span;
});

let height = CLOSED;
let bottom = 0; // where the screen ends, down from the top
const eyes = gaze(draw);

function draw(): void {
  drawing.innerHTML = robot(eyes.pose, {
    left: 120,
    right: 680,
    top: bottom - height,
    bottom,
    big: true,
  });
}

let shown: Step | undefined;
const start = Number(new URLSearchParams(location.search).get('from') ?? 0);

function scene(t: number): void {
  const at = STEPS.findLastIndex(([, from]) => t >= from);
  const index = at < 0 ? STEPS.length - 1 : at;
  const step = STEPS[index][0];
  if (step !== shown) {
    shown = step;
    cue.setAttribute('state', step);
    eyes.look(step);
  }

  // The words change with the loader: the old ones go first, so the two are never read on top of each other.
  labels.forEach((label, i) => {
    const since = (t - STEPS[i][1] + LOOP) % LOOP;
    const ended = (t - STEPS[(i + 1) % STEPS.length][1] + LOOP) % LOOP;
    label.style.opacity = String(i === index ? clamp((since - 0.09) / 0.16) : ended < 0.09 ? 1 - ended / 0.09 : 0);
  });

  const [, writing] = STEPS[1];
  const [, again] = STEPS[3];
  const leave = clamp((t - (again - 0.2)) / 0.2);
  words.forEach((word, i) => {
    word.style.opacity = String(clamp((t - writing - 0.35 - i * 0.26) / 0.2) * (1 - leave));
  });

  // The question is asked again as the loop restarts.
  const asked = ramp(t, again + 0.12, 0.45);
  const asking = t >= again;
  question.style.opacity = String(asking ? asked : 1 - leave);
  question.style.transform = asking ? `translateY(${(1 - asked) * 14}px)` : '';

  // The screen opens for the answer, mostly upward, so the robot stays in the middle of the picture.
  const open = ramp(t, writing, 0.6) - ramp(t, again, 0.5);
  height = CLOSED + (OPEN - CLOSED) * open;
  bottom = 500 + 34 * open;
  chat.style.top = `${bottom - height}px`;
  chat.style.height = `${height}px`;
  draw();
}

for (const font of ['800 74px "Big Shoulders"', '400 26px "Atkinson Hyperlegible Next"']) {
  if (!(await document.fonts.load(font)).length) throw new Error(`The font didn't load: ${font}`);
}

let began: number | undefined;
const frame = (now: number) => {
  began ??= now;
  scene((start + (now - began) / 1000) % LOOP);
  requestAnimationFrame(frame);
};
requestAnimationFrame(frame);
document.documentElement.dataset.ready = '';
