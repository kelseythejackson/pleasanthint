// The accessibility figure: the robot's screen opens to show the two parts you can't normally see. Reduced motion stops the
// loader on its screen, and the announcements part lights up as each change is spoken.
import { PAUSE_EVENT } from '../scripts/loaders.ts';
import { $, calm, paused, run } from './dom.ts';
import { drawEyes, gaze } from './eyes.ts';
import { EYES, FRAME, iso, PART, TILT } from './parts.ts';

const CHANGES = ['thinking', 'searching', 'writing', 'done'] as const;

const figure = $('#opened');
const cue = $('#opened pleasant-hint');
const cameras = figure.querySelectorAll<SVGGElement>('[data-camera]');
const parts = [...figure.querySelectorAll<SVGGElement>('[data-part]')];
const glass = $<SVGGElement>('[data-glass]', figure);
const guides = $<SVGPathElement>('[data-guides]', figure);
const leads = $<SVGPathElement>('[data-leads]', figure);
const spot = $('[data-spot]', figure);
const face = $<SVGGElement>('[data-eyes]', figure);
const voiceLabel = $('#voice-label');
const stillLabel = $('#still-label');
const reduced = $<HTMLButtonElement>('#reduced');
const replay = $<HTMLButtonElement>('#replay');
const spoken = [...document.querySelectorAll<HTMLElement>('#spoken li')];

const isStill = () => calm || reduced.getAttribute('aria-checked') === 'true';

/** 0 is closed, 1 is open. */
let open = calm ? 1 : 0;
let opening = true;

function draw(): void {
  const w = figure.clientWidth;
  const h = figure.clientHeight;
  const wide = w > 560; // the parts slide out sideways, or down on a phone
  const e = open * open * (3 - 2 * open);
  const at = [0, 1, 2, 3].map((i): [number, number] => {
    const rest = [0, 4, 6, 8][i];
    const n = wide ? rest * (1 - e) + e * i * 185 : rest;
    return [-n * TILT, n * 0.5 + e * i * (wide ? -64 : 196)];
  });
  const zoom = wide ? Math.min(w / 940, h / 610) * (1.15 - 0.15 * e) : Math.min(w / 470, h / 1125) * (1.3 - 0.3 * e);
  const ox = w / 2 - ((at[0][0] + at[3][0]) / 2) * zoom - (wide ? 20 : 58 * e);
  const oy = h / 2 - ((at[0][1] + at[3][1]) / 2 - 54) * zoom;
  for (const c of cameras) c.setAttribute('transform', `translate(${ox} ${oy}) scale(${zoom})`);
  for (const [i, p] of parts.entries()) p.setAttribute('transform', `translate(${at[i].join(' ')})`);
  glass.setAttribute('transform', `translate(${at[3].join(' ')})`);
  spot.style.transform = `translate(${ox + at[3][0] * zoom}px,${oy + at[3][1] * zoom}px) matrix(${TILT},.5,0,1,0,0)`;
  const size = String(Math.round(118 * zoom));
  if (cue.getAttribute('size') !== size) cue.setAttribute('size', size);

  // Dashed guides join the corners of the first and last part.
  const corners = [
    [-FRAME.w + 24, -FRAME.h + 24],
    [FRAME.w - 24, FRAME.h - 24],
  ].map(([u, v]) => iso(u, v));
  guides.setAttribute(
    'd',
    e < 0.05 ? '' : corners.map(([x, y]) => `M${at[0][0] + x} ${at[0][1] + y}L${at[3][0] + x} ${at[3][1] + y}`).join(''),
  );

  // Announcements are labeled above and reduced motion below. On a phone both labels sit to the right.
  const shown = e > 0.8;
  let lines = '';
  for (const [label, i, above] of [
    [voiceLabel, 1, true],
    [stillLabel, 2, false],
  ] as const) {
    const [x, y] = wide ? iso(PART.w * (above ? -0.45 : 0.4), above ? -PART.h : PART.h) : iso(PART.w, 6);
    const fromX = at[i][0] + x + (wide ? 0 : 3);
    const fromY = at[i][1] + y;
    const toX = wide ? fromX : fromX + 22;
    const toY = wide ? fromY + (above ? -58 : 62) : fromY;
    if (shown) lines += `M${fromX} ${fromY}L${toX} ${toY}`;
    const X = ox + toX * zoom;
    const Y = oy + toY * zoom;
    label.style.width = wide ? '' : `${w - X - 14}px`;
    label.style.textAlign = wide && above ? 'right' : '';
    label.style.opacity = shown ? '1' : '0';
    label.style.transform = !wide
      ? `translate(${X + 6}px,${Y - 14}px)`
      : above
        ? `translate(${X - label.offsetWidth + 8}px,${Y - label.offsetHeight - 5}px)`
        : `translate(${X - 8}px,${Y + 5}px)`;
  }
  leads.setAttribute('d', lines);
}

// Its eyes follow each change, as they do in the first figure.
const drawFace = () => {
  face.innerHTML = drawEyes(eyes.pose, ...EYES);
};
const eyes = gaze(drawFace, isStill);
function pose(state: (typeof CHANGES)[number]): void {
  cue.setAttribute('state', state);
  eyes.look(state);
}

let step = -1;
let next: ReturnType<typeof setTimeout> | undefined;
let dim: ReturnType<typeof setTimeout> | undefined;
/** Speaks one change, then moves on to the next. */
function say(i: number): void {
  step = i;
  for (const [j, li] of spoken.entries()) li.classList.toggle('current', j === i);
  pose(CHANGES[i]);
  $('small', voiceLabel).textContent = `Says ${spoken[i].textContent}`;
  draw();
  parts[1].classList.add('lit');
  clearTimeout(dim);
  dim = setTimeout(() => parts[1].classList.remove('lit'), 900);
  next = i < CHANGES.length - 1 ? setTimeout(say, 1900, i + 1) : undefined;
}

// Replay closes the screen, opens it again and speaks the four changes. With motion reduced or paused, it only speaks them.
replay.addEventListener('click', () => {
  clearTimeout(next);
  if (isStill() || paused()) {
    open = 1;
    opening = true;
    say(0);
    return;
  }
  step = -1;
  for (const li of spoken) li.classList.remove('current');
  parts[1].classList.remove('lit');
  pose('thinking');
  opening = false;
});
document.addEventListener(PAUSE_EVENT, () => {
  clearTimeout(next);
  if (!paused() && step >= 0 && step < CHANGES.length - 1) next = setTimeout(say, 900, step + 1);
});

function showStill(): void {
  parts[2].classList.toggle('lit', isStill());
  $('small', stillLabel).textContent = isStill() ? 'On. The loader holds still.' : 'Off. The loader moves.';
}
if (calm) {
  // The system setting always wins, so the switch only shows it.
  reduced.setAttribute('aria-checked', 'true');
  reduced.disabled = true;
  $('span', reduced).textContent = 'Reduced motion is on in your settings';
  replay.textContent = 'Play the announcements';
}
reduced.addEventListener('click', () => {
  const on = !isStill();
  reduced.setAttribute('aria-checked', String(on));
  cue.setAttribute('reduced-motion', on ? 'true' : 'auto');
  showStill();
});

pose('thinking');
drawFace();
showStill();
draw();
new ResizeObserver(draw).observe(figure);
document.fonts.addEventListener('loadingdone', draw);

// It opens the first time it's properly in view, then plays one answer.
let seen = false;
new IntersectionObserver(
  ([entry]) => {
    seen ||= entry.isIntersecting;
  },
  { threshold: 0.5 },
).observe(figure);
run(figure, (dt) => {
  if (!seen || (opening && open === 1)) return;
  open = opening ? Math.min(1, open + dt / 1.1) : Math.max(0, open - dt / 0.55);
  draw();
  if (open === 0) opening = true;
  else if (open === 1 && step < 0) say(0);
});
