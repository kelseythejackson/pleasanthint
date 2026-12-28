// The first figure: an example chat on the robot's screen. It plays one answer by itself, or shows the state you choose.
import { PAUSE_EVENT } from '../scripts/loaders.ts';
import { radioGroup } from '../scripts/radio.ts';
import { $, calm, paused, run, type State } from './dom.ts';
import { gaze } from './eyes.ts';
import { robot } from './robot.ts';

const ANSWER = 'The quietest is upstairs in the bookshop, five minutes away.';
const PROBLEM = 'The map didn’t load.';
const SAYS: Record<State, string> = {
  thinking: 'Thinking',
  searching: 'Searching nearby cafés',
  writing: 'Writing the answer',
  done: 'Done',
  error: 'Something went wrong',
};
/** How many seconds each state lasts, and what follows it. */
const PLAY: Record<Exclude<State, 'error'>, [number, State]> = {
  thinking: [3, 'searching'],
  searching: [3.6, 'writing'],
  writing: [3.4, 'done'],
  done: [4, 'thinking'],
};

const figure = $('#robot');
const drawing = $<SVGSVGElement>('#robot > svg');
const demo = $('#demo');
const chat = $('#chat');
const cue = $('#cue');
const says = $('#says');
const answer = $('#answer');
const again = $<HTMLButtonElement>('#again');
const play = $<HTMLButtonElement>('#play');
const code = $('#state-code');
const buttons = [...document.querySelectorAll<HTMLButtonElement>('#states button')];

let state: State = 'thinking';
let seconds = 0;
let playing = !calm;

const big = () => innerWidth > 900;

const eyes = gaze(draw);

/** Draws the robot around the chat. Measured to a fraction of a pixel, so it keeps up while the screen opens. */
function draw(): void {
  const box = demo.getBoundingClientRect();
  const top = box.top - figure.getBoundingClientRect().top - figure.clientTop;
  drawing.innerHTML = robot(eyes.pose, {
    left: demo.offsetLeft,
    right: demo.offsetLeft + demo.offsetWidth,
    top,
    bottom: top + box.height,
    chatBottom: top + chat.getBoundingClientRect().height,
    height: figure.clientHeight,
    big: big(),
  });
}

// The screen is only as tall as the chat: it opens when a line is added and closes when a new question starts.
let tall = 0;
function needed(): number {
  const top = chat.getBoundingClientRect().top;
  const style = getComputedStyle(chat);
  const ends = ([...chat.children] as HTMLElement[])
    .filter((el) => el.offsetHeight)
    .map((el) => el.getBoundingClientRect().bottom + Number.parseFloat(getComputedStyle(el).marginBottom));
  return Math.max(...ends) - top + Number.parseFloat(style.paddingBottom) + Number.parseFloat(style.borderBottomWidth);
}
function grow(jump: boolean): void {
  const to = needed();
  if (Math.abs(to - tall) < 0.5 && !jump) return; // already there, or on its way
  tall = to;
  chat.classList.toggle('grow', !jump && !calm && !paused());
  chat.style.height = `${to}px`;
}

/** On a phone the figure keeps room for the tallest chat, so the page below never moves. Measured on a hidden copy. */
function reserve(): void {
  const copy = chat.cloneNode(true) as HTMLElement;
  const stand = document.createElement('i');
  const size = big() ? 60 : 44;
  stand.style.cssText = `display:block;width:${size}px;height:${size}px`;
  $('pleasant-hint', copy).replaceWith(stand);
  const [words, text, button] = ['#says', '#answer', '#again'].map((s) => $(s, copy));
  for (const el of [copy, ...copy.querySelectorAll('[id]')]) el.removeAttribute('id');
  copy.classList.remove('grow');
  copy.style.cssText = `position:absolute;visibility:hidden;height:auto;width:${chat.offsetWidth}px`;
  demo.append(copy);
  const heightOf = (s: State, body: string) => {
    words.textContent = SAYS[s];
    text.textContent = body;
    button.hidden = s !== 'error';
    return copy.getBoundingClientRect().height;
  };
  const tallest = Math.max(heightOf('writing', ANSWER), heightOf('error', PROBLEM));
  copy.remove();
  // The buttons are tallest with "Play it through" showing.
  const was = play.hidden;
  play.hidden = false;
  figure.style.setProperty('--room', `${tallest + $('#controls').offsetHeight}px`);
  play.hidden = was;
}

function settle(): void {
  cue.setAttribute('size', big() ? '60' : '44');
  reserve();
  grow(true);
  draw();
}

const words = ANSWER.split(' ');
function write(count: number): void {
  const text = words.slice(0, count).join(' ');
  if (answer.textContent !== text) answer.textContent = text;
}

function show(next: State): void {
  state = next;
  seconds = 0;
  cue.setAttribute('state', next);
  says.textContent = SAYS[next];
  code.textContent = `state="${next}"`;
  again.hidden = next !== 'error';
  if (next === 'error') answer.textContent = PROBLEM;
  else write(next === 'done' || (next === 'writing' && !playing && (calm || paused())) ? words.length : 0);
  eyes.look(next);
  draw();
}

const group = radioGroup($('#states'), (b) => {
  speak();
  playing = false;
  play.hidden = calm;
  show(b.dataset.state as State);
});
const mark = (s: State) => {
  const b = buttons.find((x) => x.dataset.state === s);
  if (b) group.check(b);
};

/** The page says nothing on load. Once someone uses the chat, the loader announces each change, as it would in an app. */
function speak(): void {
  if (!cue.hasAttribute('decorative')) return;
  for (const [s, text] of Object.entries(SAYS)) cue.setAttribute(`label-${s}`, text);
  cue.removeAttribute('decorative');
  says.setAttribute('aria-hidden', 'true'); // the loader says these words now
}

function replay(): void {
  speak();
  playing = !calm;
  play.hidden = true;
  mark('thinking');
  show('thinking');
  buttons[0].focus();
}
play.addEventListener('click', replay);
again.addEventListener('click', () => {
  replay();
  if (calm) {
    // Nothing plays by itself under reduced motion, so go straight to the answer.
    mark('done');
    show('done');
  }
});

run(demo, (dt) => {
  seconds += dt;
  if (state === 'writing') write(Math.floor(seconds * 4));
  if (!playing || state === 'error') return;
  const [lasts, next] = PLAY[state];
  if (seconds > lasts) {
    mark(next);
    show(next);
  }
});
// Paused part-way through a sentence: show all of it, since nothing will finish it.
document.addEventListener(PAUSE_EVENT, () => {
  if (paused() && state === 'writing' && !playing) write(words.length);
});

new MutationObserver(() => grow(false)).observe(chat, {
  subtree: true,
  childList: true,
  characterData: true,
  attributes: true,
  attributeFilter: ['hidden'],
});
let width = 0;
new ResizeObserver(() => {
  if (chat.offsetWidth === width) return;
  width = chat.offsetWidth;
  settle();
}).observe(chat);
const watch = new ResizeObserver(draw);
watch.observe(figure);
watch.observe(demo);
document.fonts.addEventListener('loadingdone', settle);
show('thinking');
settle();
