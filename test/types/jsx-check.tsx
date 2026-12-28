// Type-only test: compiles if the JSX typings work, fails if they don't. Run with `npm run test:types`.
import type {} from 'pleasanthint/jsx';

export const ok = (
  <div>
    <pleasant-hint type="coil" size={20} label="Thinking" />
    <pleasant-hint type="tide" decorative reduced-motion="true" max-fps="none" time={1.2} class="x" />
  </div>
);

export const withState = <pleasant-hint state="searching" announce="polite" label-done="Answer ready" />;

// @ts-expect-error unknown states are rejected
export const badState = <pleasant-hint state="pondering" />;

// Custom loaders registered with use() can be named too.
export const custom = <pleasant-hint type="sparkle" loader-writing="my-writer" />;

export const el: HTMLElementTagNameMap['pleasant-hint'] = document.createElement('pleasant-hint');
el.refresh();

// Built-in names still autocomplete: this is the literal union, not just string.
import type { BuiltInLoaderType, LoaderDef } from 'pleasanthint';
export const builtIn: BuiltInLoaderType = 'coil';
// @ts-expect-error not a built-in
export const notBuiltIn: BuiltInLoaderType = 'sparkle';

// Custom loader definitions are type-checked.
export const def: LoaderDef = { type: 'x', name: 'X', tech: 'canvas', description: '', reducedMotion: '', paint: () => {} };
// @ts-expect-error a CSS loader needs html, css and base
export const badDef: LoaderDef = { type: 'x', name: 'X', tech: 'css', description: '', reducedMotion: '' };
