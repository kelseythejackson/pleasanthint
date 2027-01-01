// The social mockups: four images and three GIFs. Each GIF is placed from the time alone, so its last frame leads into its first.
import '../../site/src/styles/fonts.css';
import '../../site/src/scripts/loaders.ts';
import { gaze } from '../../site/src/landing/eyes.ts';
import { robot } from '../../site/src/landing/robot.ts';
import { allLoaders } from '../../src/loaders';

const params = new URLSearchParams(location.search);
const name = params.get('scene') ?? 'headline';
const stage = document.querySelector<HTMLElement>('#stage');
const template = document.querySelector<HTMLTemplateElement>(`template#${name}`);
if (!stage || !template) throw new Error(`There's no "${name}" scene.`);
stage.className = name;
stage.append(template.content.cloneNode(true));

const $ = <T extends Element = HTMLElement>(selector: string): T => {
  const el = stage.querySelector<T>(selector);
  if (!el) throw new Error(`Missing ${selector}`);
  return el;
};
const clamp = (x: number) => Math.min(1, Math.max(0, x));
/** Rounded, so a change always lands on the same frame, every time round. */
const wrap = (t: number, loop: number) => (Math.round(t * 1e4) / 1e4) % loop;
const ease = (x: number) => 1 - (1 - clamp(x)) ** 3;
const smooth = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x));

type Pose = Parameters<typeof robot>[0];
/** Draws the robot around the scene's screen. */
function drawRobot(pose: Pose, big = true): void {
  const { offsetLeft: left, offsetTop: top, offsetWidth, offsetHeight } = $('.screen');
  $('svg').innerHTML = robot(pose, { left, right: left + offsetWidth, top, bottom: top + offsetHeight, big });
}

function fillWall(size: number, times?: Record<string, number>) {
  return allLoaders.map(({ type, name: label }, i) => {
    const figure = document.createElement('figure');
    const holder = document.createElement('span');
    holder.style.cssText = `width:${size}px;height:${size}px`;
    const caption = document.createElement('figcaption');
    caption.textContent = label;
    figure.append(holder, caption);
    $('.wall').append(figure);
    const mount = () => {
      const loader = document.createElement('pleasant-hint');
      const attributes = { type, size, decorative: '', ...(times && { time: times[type] ?? 1.2 }) };
      for (const [key, value] of Object.entries(attributes)) loader.setAttribute(key, String(value));
      holder.replaceChildren(loader);
    };
    mount();
    return { holder, mount, column: i % 4, row: Math.floor(i / 4), old: true };
  });
}

const STATES = [
  ['thinking', 'Thinking'],
  ['searching', 'Searching'],
  ['writing', 'Writing'],
  ['done', 'Done'],
] as const;
const ANSWER = 'The quietest is upstairs in the bookshop, five minutes away.'.split(' ');

function addWords(reply: Element): HTMLElement[] {
  return ANSWER.map((word) => {
    const span = document.createElement('span');
    span.textContent = word;
    reply.append(span, ' ');
    return span;
  });
}
function addLabels(holder: Element, tag: string, words: string[]): HTMLElement[] {
  return words.map((text) => {
    const el = document.createElement(tag);
    el.textContent = text;
    holder.append(el);
    return el;
  });
}
/** The old words go before the new ones appear, so the two are never read on top of each other. */
function swap(labels: HTMLElement[], starts: readonly number[], s: number, loop: number): number {
  const index = starts.findLastIndex((from) => s >= from);
  labels.forEach((label, i) => {
    const ended = (s - starts[(i + 1) % starts.length] + loop) % loop;
    label.style.opacity = String(i === index ? clamp((s - starts[i] - 0.09) / 0.16) : ended < 0.09 ? 1 - ended / 0.09 : 0);
  });
  return index;
}

interface Scene {
  loop: number;
  play: (t: number) => void;
}

/** The robot answers one question. On the tall picture its screen opens downward, so the robot stays clear of the headline. */
function answer(tall = false): Scene {
  const [CLOSED, OPEN] = tall ? [224, 322] : [156, 218];
  const loop = 11;
  const starts = [0, 2.4, 5.2, 8.2];
  const [WRITE, LEAVE] = [5.2, 10.4];
  const BEFORE = 0.6; // starts this long after the question, so the first frame, often the only one shown, is a full picture
  const labels = addLabels(
    $('.labels'),
    'b',
    STATES.map(([, label]) => label),
  );
  const codes = addLabels(
    $('.codes'),
    'code',
    STATES.map(([state]) => `state="${state}"`),
  );
  const words = addWords($('.reply'));
  const eyes = gaze(() => {});
  const screen = $('.screen');
  let shown = -1;
  return {
    loop,
    play(t) {
      const s = wrap(t + BEFORE, loop);
      const index = swap(labels, starts, s, loop);
      swap(codes, starts, s, loop);
      if (index !== shown) {
        shown = index;
        $('pleasant-hint').setAttribute('state', STATES[index][0]);
        eyes.look(STATES[index][0]);
      }
      const leaving = 1 - clamp((s - LEAVE) / 0.2);
      words.forEach((word, i) => {
        word.style.opacity = String(clamp((s - WRITE - 0.35 - i * 0.24) / 0.2) * leaving);
      });
      $('.question').style.opacity = String(ease(s / 0.4) * leaving);
      const open = ease((s - WRITE) / 0.6) - smooth((s - LEAVE - 0.2) / 0.4); // closes once the answer has gone
      const height = CLOSED + (OPEN - CLOSED) * open;
      screen.style.height = `${height}px`;
      screen.style.top = `${tall ? 590 : 338 + 26 * open - height}px`;
      drawRobot(eyes.pose, tall);
    },
  };
}

/** A spinner and PleasantHint through the same answer: the question, first word and last word come at the same moments. */
function comparison(): Scene {
  const loop = 12; // whole seconds, as the spinner turns once a second
  const BEFORE = 0.6;
  const starts = [0, 2.5, 6, 10];
  const [WRITE, DONE, LEAVE] = [6, 10, 11.7];
  const labels = addLabels(
    $('.hint .labels'),
    'b',
    STATES.map(([, label]) => label),
  );
  const written = [...stage.querySelectorAll('.reply')].map(addWords);
  const pace = (DONE - WRITE - 0.4) / ANSWER.length;
  let shown = -1;
  return {
    loop,
    play(t) {
      const s = wrap(t + BEFORE, loop);
      const index = swap(labels, starts, s, loop);
      if (index !== shown) {
        shown = index;
        $('pleasant-hint').setAttribute('state', STATES[index][0]);
      }
      const leaving = 1 - clamp((s - LEAVE) / (loop - LEAVE));
      const waiting = $('.spinner .now');
      waiting.style.visibility = s < WRITE ? 'visible' : 'hidden';
      waiting.style.opacity = String(ease(s / 0.35));
      for (const words of written)
        words.forEach((word, i) => {
          word.style.opacity = String(clamp((s - WRITE - 0.1 - i * pace) / 0.2) * leaving);
        });
      for (const question of stage.querySelectorAll<HTMLElement>('.question')) question.style.opacity = String(ease(s / 0.4) * leaving);
      const passed = Math.min(s, DONE);
      $('.clock i').style.transform = `scaleX(${(passed / DONE) * leaving})`;
      $('time').textContent = `${passed.toFixed(1)} s`;
      $('time').style.opacity = String(s < 1 ? 1 : leaving);
    },
  };
}

/** All twelve, at their own speeds. Their cycles never line up, so before the loop point each fades out and starts again, in a wave. */
function wall(): Scene {
  const loop = 8;
  const WAVE = 7.1;
  const [OUT, IN] = [0.18, 0.24];
  const cells = fillWall(92);
  const looks = [
    [0, 0, 0.35],
    [1, -0.42, 0.2],
    [2.4, 0.42, 0.2],
    [3.8, -0.36, 0.42],
    [5.1, 0.36, 0.42],
    [6.3, 0, 0.35],
  ];
  return {
    loop,
    play(t) {
      for (const cell of cells) {
        const since = t - (WAVE + OUT + 0.06 * (cell.column + cell.row));
        if (since < -OUT) cell.old = true;
        else if (since >= 0 && cell.old) {
          cell.old = false;
          cell.mount();
        }
        cell.holder.style.opacity = String(since < 0 ? clamp(-since / OUT) : clamp(since / IN));
      }
      const at = looks.findLastIndex(([from]) => t >= from);
      const [from, x, y] = looks[at];
      const [, wasX, wasY] = looks[Math.max(0, at - 1)];
      const p = smooth((t - from) / 0.4);
      const shut = smooth((t - WAVE) / 0.16) - smooth((t - WAVE - 0.5) / 0.2);
      drawRobot({ x: wasX + (x - wasX) * p, y: wasY + (y - wasY) * p, open: 1 - shut, smile: 0, tilt: 0 });
    },
  };
}

await Promise.all(
  ['800 48px "National Park"', '600 19px "National Park"', '430 20px "Literata"', '600 23px "Spline Sans Mono"'].map(async (font) => {
    if (!(await document.fonts.load(font)).length) throw new Error(`The font didn't load: ${font}`);
  }),
);

const look = (x: number, y: number): Pose => ({ x, y, open: 1, smile: 0, tilt: 0 });
if (name === 'headline') drawRobot(look(0.3, -0.35));
if (name === 'code') drawRobot(look(-0.1, 0.42));
// Each loader is held at the moment it reads best.
if (name === 'loaders') fillWall(84, { tide: 0.35 });

const scenes: Record<string, () => Scene> = { answer: () => answer(), reel: () => answer(true), comparison, wall };
if (scenes[name]) {
  const { loop, play } = scenes[name]();
  const start = Number(params.get('from') ?? 0);
  let began: number | undefined;
  const frame = (now: number) => {
    began ??= now;
    play(wrap(start + (now - began) / 1000, loop));
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
document.documentElement.dataset.ready = '';
