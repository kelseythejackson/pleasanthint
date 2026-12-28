import type { CssLoaderDef } from '../types';

export const tide: CssLoaderDef = {
  type: 'tide',
  name: 'Tide',
  tech: 'css',
  description: 'Three wide rounded bars rising unevenly, like a voice level. Suits streaming output.',
  reducedMotion: 'Bars hold still and fade.',
  base: 1.3,
  // Three wide bars rather than five thin ones, so they stay apart at 16px instead of blurring together.
  // Each bar's offset comes from the stylesheet, not a style attribute, which strict CSPs block.
  html: '<div class="pleasanthint-tide"><i class="pleasanthint-animate"></i><i class="pleasanthint-animate"></i><i class="pleasanthint-animate"></i></div>',
  css: `
.pleasanthint-tide{display:flex;gap:14%;align-items:center;width:58%;height:62%}
.pleasanthint-tide i{flex:1;height:100%;border-radius:99px;background:var(--pleasanthint-color);animation:pleasanthint-tide var(--pleasanthint-duration) ease-in-out infinite;animation-delay:calc(var(--pleasanthint-duration) * var(--pleasanthint-d,0))}
.pleasanthint-tide i:nth-child(2){--pleasanthint-d:-.36}.pleasanthint-tide i:nth-child(3){--pleasanthint-d:-.17}
@keyframes pleasanthint-tide{0%,100%{transform:scaleY(.3)}40%{transform:scaleY(1)}70%{transform:scaleY(.5)}}
`,
};
