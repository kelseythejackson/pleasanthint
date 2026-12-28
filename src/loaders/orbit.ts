import type { CssLoaderDef } from '../types';

export const orbit: CssLoaderDef = {
  type: 'orbit',
  name: 'Orbit',
  tech: 'css',
  description: 'Three dots of different sizes circling a faint track and pulsing. Busier, for active work.',
  // All three dots sit on the track, 40% out from the middle, so they read as orbiting rather than scattered.
  // Border widths can't be percentages, so the track's width is in container units (cqw), with a minimum for 16px.
  // Dots have minimum sizes so they stay visible at 16–20px, where percentages alone shrink them below 2px.
  reducedMotion: 'Dots stay still on the track and fade together.',
  base: 1.7,
  html: '<div class="pleasanthint-orbit pleasanthint-animate"><i class="pleasanthint-animate"></i><i class="pleasanthint-animate"></i><i class="pleasanthint-animate"></i></div>',
  css: `
.pleasanthint-orbit{position:relative;width:74%;height:74%;container-type:size;animation:pleasanthint-spin var(--pleasanthint-duration) cubic-bezier(.45,.05,.55,.95) infinite}
.pleasanthint-orbit::before{content:'';position:absolute;inset:10%;border-radius:50%;border:max(3.5cqw,1px) solid var(--pleasanthint-color);opacity:.22;box-sizing:border-box}
.pleasanthint-orbit i{position:absolute;border-radius:50%;background:var(--pleasanthint-color);width:var(--pleasanthint-s);height:var(--pleasanthint-s);left:calc(var(--pleasanthint-x) - var(--pleasanthint-s) / 2);top:calc(var(--pleasanthint-y) - var(--pleasanthint-s) / 2);animation:pleasanthint-pulse var(--pleasanthint-duration) ease-in-out infinite}
.pleasanthint-orbit i:nth-child(1){--pleasanthint-s:max(24%,4.4px);--pleasanthint-x:50%;--pleasanthint-y:10%}
.pleasanthint-orbit i:nth-child(2){--pleasanthint-s:max(18%,3.6px);--pleasanthint-x:19%;--pleasanthint-y:76%;opacity:.8;animation-delay:calc(var(--pleasanthint-duration) * -.33)}
.pleasanthint-orbit i:nth-child(3){--pleasanthint-s:max(13%,3px);--pleasanthint-x:88%;--pleasanthint-y:64%;opacity:.6;animation-delay:calc(var(--pleasanthint-duration) * -.66)}
@keyframes pleasanthint-spin{to{transform:rotate(360deg)}}
@keyframes pleasanthint-pulse{0%,100%{transform:scale(.84)}50%{transform:scale(1.12)}}
`,
};
