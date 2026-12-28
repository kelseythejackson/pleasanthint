// Small helpers for the landing page's scripts.
import { sitePaused } from '../scripts/loaders.ts';

export const STATES = ['thinking', 'searching', 'writing', 'done', 'error'] as const;
export type State = (typeof STATES)[number];

/** The system's reduced-motion setting, read once when the page opens. */
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const paused = sitePaused;

/** Finds one element, and says which one is missing if the markup and the scripts drift apart. */
export function $<T extends Element = HTMLElement>(selector: string, root: ParentNode = document): T {
  const el = root.querySelector<T>(selector);
  if (!el) throw new Error(`The landing page has no ${selector}`);
  return el;
}

/** Runs `step` every frame while `el` is on screen and motion isn't paused. Never under reduced motion. */
export function run(el: Element, step: (dt: number) => void): void {
  if (calm) return;
  let on = true;
  let last = 0;
  new IntersectionObserver(([entry]) => {
    on = entry.isIntersecting;
  }).observe(el);
  const frame = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (on && !paused()) step(dt);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
