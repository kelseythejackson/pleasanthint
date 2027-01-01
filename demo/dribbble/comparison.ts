// The README's comparison, laid out for Dribbble: a spinner beside PleasantHint, through the same 10-second answer.
// Both sides get the question, the first word and the last word at the same moments. Everything is placed from the time alone.
import '../../site/src/styles/fonts.css';
import '../../site/src/scripts/loaders.ts';
import { gaze } from '../../site/src/landing/eyes.ts';
import { robot } from '../../site/src/landing/robot.ts';

const LOOP = 12.5;
const BEFORE = 0.5; // the video starts this long after the question, so its first frame is already a full picture
// Seconds since the question.
const STEPS = [
  ['thinking', 0, 'Thinking'],
  ['searching', 2.5, 'Searching'],
  ['writing', 6, 'Writing'],
  ['done', 10, 'Done'],
] as const;
const WRITE = 6;
const DONE = 10;
const LEAVE = 12.2; // the answer has been up long enough: clear the screens
const ANSWER = 'The quietest is upstairs in the bookshop, five minutes away.'.split(' ');

const $ = <T extends Element = HTMLElement>(selector: string): T => {
  const el = document.querySelector<T>(selector);
  if (!el) throw new Error(`Missing ${selector}`);
  return el;
};
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => 1 - (1 - clamp(x)) ** 3;

const drawing = $<SVGSVGElement>('#stage > svg');
const loader = $('pleasant-hint');
const waiting = $('#spinner .now');
const questions = [...document.querySelectorAll<HTMLElement>('.question')];

const labels = STEPS.map(([, , words]) => {
  const b = document.createElement('b');
  b.textContent = words;
  $('#hint .words').append(b);
  return b;
});
// The same words in both answers, so both can be written at once.
const written = [...document.querySelectorAll('.answer')].map((answer) =>
  ANSWER.map((word) => {
    const span = document.createElement('span');
    span.textContent = word;
    answer.append(span, ' ');
    return span;
  }),
);

const TOP = 152;
const BOTTOM = 464;
const PAD = 14; // the robot's own frame, at this size
const eyes = gaze(draw);
function draw(): void {
  // The spinner's screen has the same frame as the robot's, with nobody holding it.
  const frame = (y: number, fill: string) =>
    `<rect x="${32 - PAD}" y="${y}" width="${320 + 2 * PAD}" height="${BOTTOM - TOP + 2 * PAD}" rx="32" fill="var(--${fill})" stroke="var(--ink)" stroke-width="2.2"/>`;
  drawing.innerHTML =
    frame(TOP - PAD + 6, 'tint') +
    frame(TOP - PAD, 'paper') +
    robot(eyes.pose, { left: 423, right: 743, top: TOP, bottom: BOTTOM, big: false });
}

let shown = '';
function scene(t: number): void {
  const s = (t + BEFORE) % LOOP; // since the question
  const index = STEPS.findLastIndex(([, from]) => s >= from);
  const state = STEPS[index][0];
  if (state !== shown) {
    shown = state;
    loader.setAttribute('state', state);
    eyes.look(state);
  }
  const leaving = 1 - clamp((s - LEAVE) / (LOOP - LEAVE));

  // The words change with the loader: the old ones go first, so the two are never read on top of each other.
  labels.forEach((label, i) => {
    const since = s - STEPS[i][1];
    const ended = (s - STEPS[(i + 1) % STEPS.length][1] + LOOP) % LOOP;
    label.style.opacity = String(i === index ? clamp((since - 0.09) / 0.16) : ended < 0.09 ? 1 - ended / 0.09 : 0);
  });

  // The spinner turns until the first word, then goes: it never says what's happening, or that it's finished.
  waiting.style.display = s < WRITE ? '' : 'none';
  waiting.style.opacity = String(ease(s / 0.35));

  const pace = (DONE - WRITE - 0.4) / ANSWER.length;
  for (const words of written)
    words.forEach((word, i) => {
      word.style.opacity = String(clamp((s - WRITE - 0.1 - i * pace) / 0.2) * leaving);
    });
  for (const question of questions) {
    question.style.opacity = String(ease(s / 0.4) * leaving);
    question.style.transform = `translateY(${(1 - ease(s / 0.4)) * 12}px)`;
  }

  const passed = Math.min(s, DONE);
  $('#clock i').style.transform = `scaleX(${(passed / DONE) * leaving})`;
  $('time').textContent = `${passed.toFixed(1)} s`;
  $('time').style.opacity = String(s < 1 ? 1 : leaving);
  draw();
}

for (const font of ['800 50px "Big Shoulders"', '400 22px "Atkinson Hyperlegible Next"']) {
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
