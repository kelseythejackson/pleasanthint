// The loaders in use: a chat, an agent's task and a voice reply take turns on the robot's screen.
// Each starts afresh as it slides in, so every loop is the same. Everything else is placed from the time alone.
import '../../site/src/styles/fonts.css';
import '../../site/src/scripts/loaders.ts';
import { gaze } from '../../site/src/landing/eyes.ts';
import { robot } from '../../site/src/landing/robot.ts';

const TURN = 4.5; // seconds each one has the screen
const LOOP = 3 * TURN;
const SLIDE = 0.55;
const BEFORE = 0.6; // the video starts this long into the chat, once it has slid in, so its first frame is a full picture
const WIDTH = 560;

const $ = <T extends Element = HTMLElement>(selector: string, root: ParentNode = document): T => {
  const el = root.querySelector<T>(selector);
  if (!el) throw new Error(`Missing ${selector}`);
  return el;
};
const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x));
const fade = (el: HTMLElement, amount: number) => {
  el.style.opacity = String(amount);
};

const drawing = $<SVGSVGElement>('#stage > svg');
const eyes = gaze(draw);
function draw(): void {
  drawing.innerHTML = robot(eyes.pose, { left: 120, right: 680, top: 169, bottom: 474, big: true });
}

/** Gives a loader these attributes: a new one if there's none, or a cross-fade if they've changed. */
function show(holder: HTMLElement, size: number, attributes: Record<string, string>): void {
  let loader = holder.querySelector('pleasant-hint');
  const isNew = !loader;
  loader ??= document.createElement('pleasant-hint');
  for (const [name, value] of Object.entries({ size: String(size), decorative: '', ...attributes }))
    if (loader.getAttribute(name) !== value) loader.setAttribute(name, value);
  if (isNew) holder.append(loader);
}

const words = 'Saturday: the old town, then the river. Sunday: the tram out to the sea.'.split(' ').map((word) => {
  const span = document.createElement('span');
  span.textContent = word;
  $('.answer').append(span, ' ');
  return span;
});
const CHAT = [
  ['thinking', 0, 'Thinking'],
  ['writing', 1.3, 'Writing'],
  ['done', 3.1, 'Done'],
] as const;
function chat(u: number): void {
  const [state, , label] = CHAT[CHAT.findLastIndex(([, from]) => u >= from)];
  show($('.status span'), 44, { state });
  $('.status p').textContent = label;
  eyes.look(state);
  words.forEach((word, i) => fade(word, clamp((u - 1.4 - i * 0.115) / 0.16)));
}

// When each job starts and ends, the loader that suits it, and where the robot looks.
const JOBS = [
  [0.4, 1.2, 'skim', 'writing'],
  [1.2, 2, 'sweep', 'searching'],
  [2, 2.8, 'scribble', 'writing'],
  [2.8, 3.6, 'orbit', 'thinking'],
] as const;
const rows = all('li');
function agent(u: number): void {
  JOBS.forEach(([from, to, type, look], i) => {
    const holder = $('span', rows[i]);
    if (u >= from) show(holder, 44, { state: u < to ? 'searching' : 'done', 'loader-searching': type });
    if (u >= from && u < to) eyes.look(look);
    holder.style.setProperty('--waiting', String(1 - clamp((u - from) / 0.15)));
    // Waiting jobs are gray, and the one in hand and those finished are in full color.
    const share = Math.round(clamp((u - from) / 0.2) * 100);
    rows[i].style.color = `color-mix(in srgb, var(--text) ${share}%, var(--gray))`;
  });
  if (u >= JOBS[3][1]) eyes.look('done');
}

const REPLY = 1.9;
const [listening, speaking] = all('.doing b');
const [asked, replied] = all('.said b');
function voice(u: number): void {
  show($('.voice'), 160, { type: u < REPLY ? 'pond' : 'hum' });
  eyes.look(u < REPLY ? 'searching' : 'done');
  const before = 1 - clamp((u - REPLY) / 0.09);
  const after = clamp((u - REPLY - 0.09) / 0.16);
  fade(listening, before);
  fade(speaking, after);
  fade(asked, clamp((u - 0.5) / 0.25) * before);
  fade(replied, clamp((u - REPLY - 0.3) / 0.25));
}

const turns = [chat, agent, voice];
const panels = all('.panel');
const keys = all('#foot i');
let active = -1;

function scene(t: number): void {
  // The sliver added keeps rounding from putting a change a frame early on one pass and not the next.
  const s = (t + BEFORE + 0.0001) % LOOP;
  const now = Math.floor(s / TURN);
  const u = s - now * TURN;
  if (now !== active) {
    active = now;
    for (const loader of panels[now].querySelectorAll('pleasant-hint')) loader.remove();
  }
  const slid = smooth(u / SLIDE);
  const chosen = clamp((u - 0.16) / 0.12); // the buttons change quickly, so their words are never lost

  panels.forEach((panel, i) => {
    const leaving = i === (now + 2) % 3 && slid < 1;
    panel.style.display = i === now || leaving ? '' : 'none';
    panel.style.transform = `translateX(${(leaving ? -slid : 1 - slid) * WIDTH}px)`;
    fade(keys[i], i === now ? chosen : leaving ? 1 - chosen : 0);
  });
  turns[now](u);
  draw();
}

for (const font of ['800 50px "Big Shoulders"', '400 25px "Atkinson Hyperlegible Next"']) {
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
