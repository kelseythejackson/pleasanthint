// The robot's eyes, shared by both figures. They glide from one state's look to the next: the pupils slide, and the lids
// close before the eyes become a smile (done) or a flat line (error).
import { calm, paused, type State } from './dom.ts';
import { EYE, PUPIL } from './ink.ts';

interface Pose {
  /** Where the pupils sit, as a share of the eye's radius. */
  x: number;
  y: number;
  /** 1 is wide open, 0 is shut: a single line. */
  open: number;
  /** How far the shut line curves into a smile, or tilts. */
  smile: number;
  tilt: number;
}

const POSES: Record<State, Pose> = {
  thinking: { x: 0.18, y: -0.4, open: 1, smile: 0, tilt: 0 },
  searching: { x: 0.45, y: 0, open: 1, smile: 0, tilt: 0 },
  writing: { x: -0.1, y: 0.42, open: 1, smile: 0, tilt: 0 },
  done: { x: 0, y: 0, open: 0, smile: 1, tilt: 0 },
  error: { x: 0, y: 0, open: 0, smile: 0, tilt: 1 },
};

const GLANCE = 340; // ms, for the pupils to move
const LIDS = 460; // ms, to close or open as well

const ease = (t: number) => {
  const p = Math.min(1, Math.max(0, t));
  return p * p * (3 - 2 * p);
};
const mix = (a: number, b: number, p: number) => a + (b - a) * p;

function between(from: Pose, to: Pose, t: number): Pose {
  // Shut before smiling, and stop smiling before opening. The two overlap a little, so it reads as one movement.
  const first = ease(t / 0.6);
  const second = ease((t - 0.4) / 0.6);
  const [lids, line] = to.open < from.open ? [first, second] : to.open > from.open ? [second, first] : [ease(t), ease(t)];
  return {
    x: mix(from.x, to.x, ease(t)),
    y: mix(from.y, to.y, ease(t)),
    open: mix(from.open, to.open, lids),
    smile: mix(from.smile, to.smile, line),
    tilt: mix(from.tilt, to.tilt, line),
  };
}

export interface Gaze {
  readonly pose: Pose;
  look(state: State): void;
}

/** Calls `draw` on every frame of a change. With motion reduced, paused or `still`, the eyes change at once. */
export function gaze(draw: () => void, still = () => false): Gaze {
  let pose = POSES.thinking;
  let to = pose;
  let frame = 0;
  return {
    get pose() {
      return pose;
    },
    look(state) {
      if (POSES[state] === to) return;
      const from = pose; // wherever they are now, even part-way
      to = POSES[state];
      const lasts = from.open === to.open ? GLANCE : LIDS;
      cancelAnimationFrame(frame);
      const jump = () => calm || paused() || still();
      if (jump()) {
        pose = to;
        draw();
        return;
      }
      let start: number | undefined;
      const step = (now: number) => {
        start ??= now;
        const t = jump() ? 1 : (now - start) / lasts;
        pose = t < 1 ? between(from, to, t) : to;
        draw();
        if (t < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    },
  };
}

const n = (value: number) => value.toFixed(2);

/** Draws both eyes. The outline comes from the group they're put in. */
export function drawEyes({ x: px, y: py, open, smile, tilt }: Pose, cx: number, y: number, gap: number, r: number): string {
  return [-1, 1]
    .map((side) => {
      const x = cx + side * gap;
      let out = '';
      if (open > 0.02) {
        out += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r)}" ry="${n(r * open)}" fill="${EYE}"/>`;
        out += `<ellipse cx="${n(x + px * r)}" cy="${n(y + py * r * open)}" rx="${n(r * 0.52)}" ry="${n(r * 0.52 * open)}" fill="${PUPIL}"/>`;
      }
      // The lids meet in a line that thickens as they close.
      const shut = 1 - open / 0.4;
      if (shut > 0) {
        const half = r * mix(0.8, 1, Math.max(smile, open / 0.4));
        const end = r * 0.4 * smile;
        const lean = side * r * 0.45 * tilt;
        out += `<path d="M${n(x - half)} ${n(y + end - lean)}Q${n(x)} ${n(y - r * 1.3 * smile)} ${n(x + half)} ${n(y + end + lean)}" fill="none" stroke-width="${n(r * 0.42 * shut)}" style="vector-effect:none"/>`;
      }
      return out;
    })
    .join('');
}
