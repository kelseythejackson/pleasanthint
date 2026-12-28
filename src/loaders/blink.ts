import type { CssLoaderDef } from '../types';

/** The eyes use --pleasanthint-eye if the page sets it, else the loader color. */
export const blink: CssLoaderDef = {
  type: 'blink',
  name: 'Blink',
  tech: 'css',
  description: 'A small line-drawn face that glances left and right and blinks.',
  reducedMotion: 'Eyes stay forward and fade gently.',
  base: 4.2,
  // An outline rather than a filled head, so it sits lightly next to text and icons. The outline's width is in
  // container units (cqw), because border widths can't be percentages, with a minimum so it holds up at 16px.
  html: '<div class="pleasanthint-blink"><div class="pleasanthint-eyes pleasanthint-animate"><i class="pleasanthint-animate"></i><i class="pleasanthint-animate"></i></div></div>',
  css: `
.pleasanthint-blink{position:relative;width:74%;height:70%;container-type:size;display:grid;place-items:center}
.pleasanthint-blink::before{content:'';position:absolute;inset:0;border:max(8cqw,1.5px) solid var(--pleasanthint-color);border-radius:46% 54% 50% 50%/55% 50% 50% 45%}
.pleasanthint-blink .pleasanthint-eyes{display:flex;gap:18%;width:62%;margin-top:-8%;justify-content:center;animation:pleasanthint-look var(--pleasanthint-duration) ease-in-out infinite}
.pleasanthint-blink i{width:max(22%,2px);aspect-ratio:1/1.45;background:var(--pleasanthint-eye,var(--mulling-eye,var(--tl-eye,var(--pleasanthint-color))));border-radius:50%;animation:pleasanthint-blinking var(--pleasanthint-duration) infinite}
@keyframes pleasanthint-look{0%,18%,82%,100%{transform:translateX(0)}28%,44%{transform:translateX(-16%)}56%,72%{transform:translateX(16%)}}
@keyframes pleasanthint-blinking{0%,46%,52%,88%,92%,100%{transform:scaleY(1)}49%,90%{transform:scaleY(.1)}}
@media (forced-colors: active){.pleasanthint-host .pleasanthint-blink i{background:CanvasText}}
`,
};
