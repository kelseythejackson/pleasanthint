import type { CssLoaderDef } from '../types';

export const ember: CssLoaderDef = {
  type: 'ember',
  name: 'Ember',
  tech: 'css',
  description: 'A small dot that swells and sends out thin rings, like a slow pulse. The quietest way to say “working”.',
  reducedMotion: 'The rings hide and the dot fades gently.',
  base: 2.6,
  // Two rings, half a cycle apart, each growing from the dot's edge and fading as it goes. Thin rings stay crisp
  // at 16px where a soft glow turns to a smudge. They aren't marked pleasanthint-animate: the calm version would leave
  // them still and visible, so they hide instead. The dot has a minimum size for 16px, and the rings a minimum
  // width, in container units (cqw) because border widths can't be percentages.
  html: '<div class="pleasanthint-ember"><b></b><b></b><i class="pleasanthint-animate"></i></div>',
  css: `
.pleasanthint-ember{width:88%;height:88%;container-type:size;display:grid;place-items:center}
.pleasanthint-ember i,.pleasanthint-ember b{grid-area:1/1;border-radius:50%}
.pleasanthint-ember i{background:var(--pleasanthint-color);width:max(36%,5.5px);height:max(36%,5.5px);animation:pleasanthint-ember-dot var(--pleasanthint-duration) ease-in-out infinite}
.pleasanthint-ember b{width:100%;height:100%;box-sizing:border-box;border:max(4cqw,1px) solid var(--pleasanthint-color);opacity:0;animation:pleasanthint-ember-ring var(--pleasanthint-duration) cubic-bezier(.2,.6,.4,1) infinite}
.pleasanthint-ember b+b{animation-delay:calc(var(--pleasanthint-duration) * -.5)}
.pleasanthint-reduced .pleasanthint-ember b{display:none}
@keyframes pleasanthint-ember-dot{0%,100%{transform:scale(.86)}45%{transform:scale(1.06)}}
@keyframes pleasanthint-ember-ring{0%{transform:scale(.38);opacity:.6}100%{transform:scale(1);opacity:0}}
`,
};
