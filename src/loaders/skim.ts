import type { CssLoaderDef } from '../types';

export const skim: CssLoaderDef = {
  type: 'skim',
  name: 'Skim',
  tech: 'css',
  description: 'Three lines like a list of results, read one at a time by a soft band moving down them. Suits searching sources.',
  reducedMotion: 'Three plain lines that fade gently.',
  base: 2.4,
  // The band is exactly one line-plus-gap tall, so moving it by its own height steps it from one line to the
  // next whatever the size. It rests on each line in turn while that line goes solid, then slides to the next.
  // Line offsets come from the stylesheet, not a style attribute, which strict CSPs block.
  // Calm: the band hides and the lines go solid, so it reads as three lines of text.
  html: '<div class="pleasanthint-skim"><b></b><i class="pleasanthint-animate"></i><i class="pleasanthint-animate"></i><i class="pleasanthint-animate"></i></div>',
  css: `
.pleasanthint-skim{position:relative;display:flex;flex-direction:column;justify-content:center;gap:max(12%,2px);width:74%;height:74%}
.pleasanthint-skim i{display:block;height:max(13%,2px);border-radius:99px;background:var(--pleasanthint-color);opacity:.32;animation:pleasanthint-skim-line var(--pleasanthint-duration) ease-in-out infinite;animation-delay:calc(var(--pleasanthint-duration) * var(--pleasanthint-d,0))}
.pleasanthint-skim i:nth-child(3){width:72%;--pleasanthint-d:-.72}.pleasanthint-skim i:nth-child(4){width:88%;--pleasanthint-d:-.44}
.pleasanthint-skim b{position:absolute;top:50%;left:-6%;right:-6%;height:calc(max(13%,2px) + max(12%,2px));border-radius:99px;background:var(--pleasanthint-color);opacity:0;animation:pleasanthint-skim-band var(--pleasanthint-duration) ease-in-out infinite}
.pleasanthint-reduced .pleasanthint-skim b{display:none}
@keyframes pleasanthint-skim-line{0%,36%,100%{opacity:.32}8%,24%{opacity:1}}
@keyframes pleasanthint-skim-band{0%{transform:translateY(-150%);opacity:0}8%,24%{transform:translateY(-150%);opacity:.16}36%,52%{transform:translateY(-50%);opacity:.16}64%,80%{transform:translateY(50%);opacity:.16}92%,100%{transform:translateY(50%);opacity:0}}
`,
};
