import type { CssLoaderDef } from './types';

/**
 * Layout shared by every loader.
 * - Each loader sits in a `.pleasanthint-layer`; when the state changes, the old layer fades out over the new one.
 * - Forced-colors mode (e.g. Windows High Contrast) switches to system colors so shapes never disappear.
 *
 * CSS comments are kept out of these strings because they would ship to every user.
 */
export const baseCss = `
.pleasanthint-host{display:inline-grid;place-items:center;width:var(--pleasanthint-size,20px);height:var(--pleasanthint-size,20px);color:inherit;vertical-align:middle;flex:none}
.pleasanthint-wrap{width:100%;height:100%;display:grid;place-items:center;--pleasanthint-color:var(--pleasanthint-set-color,currentColor);--mulling-color:var(--pleasanthint-color);--tl-c:var(--pleasanthint-color)}
.pleasanthint-host canvas{display:block;width:100%;height:100%}
:host{display:inline-flex;vertical-align:middle}
:host([hidden]){display:none}
.pleasanthint-layer{grid-area:1/1;width:100%;height:100%;display:grid;place-items:center;transition:opacity .2s ease}
.pleasanthint-layer.pleasanthint-in,.pleasanthint-layer.pleasanthint-out{opacity:0}

@media (forced-colors: active){
  .pleasanthint-host{forced-color-adjust:none;color:CanvasText}
  .pleasanthint-host .pleasanthint-wrap{--pleasanthint-color:CanvasText}
  .pleasanthint-host .pleasanthint-mark{--pleasanthint-done:CanvasText;--pleasanthint-error:CanvasText}
}
`;

/** The done and error endings: a ring settles in and the mark draws itself on, then both hold still. */
export const markCss = `
.pleasanthint-mark{width:86%;height:86%;fill:none;stroke:var(--pleasanthint-color);stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;overflow:visible}
.pleasanthint-done{stroke:var(--pleasanthint-done,var(--mulling-done,var(--tl-done,var(--pleasanthint-color))))}
.pleasanthint-error{stroke:var(--pleasanthint-error,var(--mulling-error,var(--tl-error,var(--pleasanthint-color))))}
.pleasanthint-mark .pleasanthint-ring{opacity:.35;transform-origin:50% 50%;animation:pleasanthint-ring .45s ease-out both}
.pleasanthint-mark .pleasanthint-stroke{stroke-dasharray:1;stroke-dashoffset:1;animation:pleasanthint-draw .4s .15s ease-out forwards}
.pleasanthint-mark .pleasanthint-dot{stroke-width:2.6;animation:pleasanthint-appear .2s .45s ease-out both}
@keyframes pleasanthint-ring{from{transform:scale(.55);opacity:0}}
@keyframes pleasanthint-draw{to{stroke-dashoffset:0}}
@keyframes pleasanthint-appear{from{opacity:0}}
`;

/**
 * Reduced motion: no movement, only a slow change in opacity, for elements marked `pleasanthint-animate` (or
 * `mulling-animate` or `tl-a`, from the library's earlier names).
 * The fade stops at 80%: any color with 4.5:1 contrast keeps at least 3:1 there (WCAG 1.4.11).
 * Endings appear fully drawn and fade in once. Calm canvases draw one still frame and fade in CSS,
 * so no JavaScript runs per frame.
 * The calm `animation` shorthand resets animation-play-state, so the paused rule repeats the calm selectors
 * (with higher specificity, and later) to keep `paused` working under reduced motion.
 */
export const calmCss = `
.pleasanthint-reduced :is(.pleasanthint-animate,.mulling-animate,.tl-a){animation:pleasanthint-calm 2.6s ease-in-out infinite !important;transform:none !important}
.pleasanthint-reduced .pleasanthint-mark .pleasanthint-animate{animation:pleasanthint-appear .3s ease-out both !important;stroke-dashoffset:0 !important}
.pleasanthint-host canvas.pleasanthint-calm{animation:pleasanthint-calm 2.6s ease-in-out infinite}
.pleasanthint-paused,.pleasanthint-paused *,.pleasanthint-paused .pleasanthint-reduced :is(.pleasanthint-animate,.mulling-animate,.tl-a){animation-play-state:paused !important}
@keyframes pleasanthint-calm{0%,100%{opacity:.8}50%{opacity:1}}
`;

/** Styles every loader needs: layout, layers, forced colors, the done/error endings and reduced motion. */
export const coreCss = [baseCss, markCss, calmCss].join('\n');

/* ---------- Injection ----------
 * One growing stylesheet: the core styles, plus each CSS loader's styles the first time that loader is shown.
 * Shadow roots share one constructable sheet; documents (and browsers without constructable sheets) get a <style> tag.
 * Both are updated in place when a new loader's styles are added.
 */

let sheetText = coreCss;
const addedLoaders = new Set<string>();
/** What each root was given: the shared sheet (adopted) or a <style> tag. Checked on every mount, so removed styles come back. */
let applied = new WeakMap<Document | ShadowRoot, HTMLStyleElement | CSSStyleSheet>();
const styleTags = new Set<HTMLStyleElement>();
let sharedSheet: CSSStyleSheet | null | undefined;
/** The last nonce seen, so tags added later (another root, or a replacement for a removed tag) carry it too. */
let knownNonce: string | undefined;

/** One constructable stylesheet shared by every shadow root, instead of a <style> copy in each. */
function getSharedSheet(): CSSStyleSheet | null {
  if (sharedSheet !== undefined) return sharedSheet;
  try {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(sheetText);
    sharedSheet = sheet;
  } catch {
    sharedSheet = null; // older browsers and some test DOMs
  }
  return sharedSheet;
}

/** The page's nonce from `<meta property="csp-nonce">`, the convention Vite and other tools use. */
function pageNonce(doc: Document): string | undefined {
  const meta = doc.querySelector<HTMLMetaElement>('meta[property="csp-nonce"]');
  // Browsers hide the nonce attribute's value once the page has a policy, but keep the `nonce` property.
  return (meta && (meta.nonce || meta.getAttribute('nonce') || meta.content)) || undefined;
}

/** Whether `root` still has the styles it was given: page-swap tools can remove tags or reset adopted sheets. */
function stillApplied(root: Document | ShadowRoot): boolean {
  const given = applied.get(root);
  if (!given) return false;
  if ('nodeType' in given) return given.getRootNode() === root;
  return (root as ShadowRoot).adoptedStyleSheets.includes(given);
}

/** Adds the stylesheet to a document or shadow root, again if it has been removed since. */
export function ensureStyles(root: Document | ShadowRoot, nonce?: string): void {
  if (nonce) knownNonce = nonce;
  if (stillApplied(root)) return;
  // nodeType checks instead of instanceof, so this works across frames and test DOMs.
  const isDoc = root.nodeType === 9;

  if (!isDoc && 'adoptedStyleSheets' in root) {
    const sheet = getSharedSheet();
    if (sheet) {
      try {
        root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
        applied.set(root, sheet);
        return;
      } catch {
        // A sheet from another document (e.g. an iframe) can't be adopted: fall back to <style>.
      }
    }
  }

  const doc = (isDoc ? root : root.ownerDocument) as Document;
  const el = doc.createElement('style');
  el.setAttribute('data-pleasanthint', '');
  const n = knownNonce ?? pageNonce(doc);
  if (n) el.nonce = n;
  el.textContent = sheetText;
  if (isDoc) ((root as Document).head ?? (root as Document).documentElement).appendChild(el);
  else root.appendChild(el);
  styleTags.add(el);
  applied.set(root, el);
}

/** Adds a CSS loader's styles to every injected stylesheet, once per definition. */
export function ensureLoaderStyles(def: CssLoaderDef): void {
  const key = `${def.type}\u0000${def.css}`;
  if (addedLoaders.has(key)) return;
  addedLoaders.add(key);
  sheetText += `\n${def.css}`;
  if (sharedSheet) sharedSheet.replaceSync(sheetText);
  for (const el of styleTags) {
    if (el.isConnected) el.textContent = sheetText;
    else styleTags.delete(el);
  }
}

/** Everything a set of loaders needs, as one string, for apps whose CSP means they must ship the CSS themselves. */
export function cssFor(defs: readonly { tech: string; css?: string }[]): string {
  return [coreCss, ...defs.map((d) => (d.tech === 'css' ? (d.css ?? '') : ''))].filter(Boolean).join('\n');
}

/** Internal, for tests: forget which roots have styles. Not exported from any entry point. */
export function resetStyles(): void {
  applied = new WeakMap();
  knownNonce = undefined;
  for (const el of styleTags) el.remove();
  styleTags.clear();
}
