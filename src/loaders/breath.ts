import type { CssLoaderDef } from '../types';

export const breath: CssLoaderDef = {
  type: 'breath',
  name: 'Breath',
  tech: 'css',
  description: 'Two soft, see-through blobs that drift through each other as they swell. Calm, for long waits.',
  reducedMotion: 'The blobs settle into one and fade in and out in place.',
  base: 3.2,
  // The second blob runs half a cycle behind, so the two pass through each other twice a cycle. Where they
  // overlap the color is stronger, which keeps the middle solid enough to read at 16px.
  html: '<div class="pleasanthint-breath"><i class="pleasanthint-animate"></i><i class="pleasanthint-animate"></i></div>',
  css: `
.pleasanthint-breath{position:relative;width:68%;height:68%}
.pleasanthint-breath i{position:absolute;inset:0;background:var(--pleasanthint-color);opacity:.6;border-radius:42% 58% 55% 45%/48% 42% 58% 52%;animation:pleasanthint-breath var(--pleasanthint-duration) ease-in-out infinite}
.pleasanthint-breath i+i{animation-delay:calc(var(--pleasanthint-duration) * -.5)}
@keyframes pleasanthint-breath{
  0%,100%{transform:translate(-11%,5%) scale(.84) rotate(0deg);border-radius:42% 58% 55% 45%/48% 42% 58% 52%}
  50%{transform:translate(11%,-5%) scale(1) rotate(60deg);border-radius:58% 42% 45% 55%/55% 58% 42% 45%}
}
`,
};
