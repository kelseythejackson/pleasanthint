---
# Generated from MIGRATING.md by site/scripts/sync-docs.mjs. Edit that file, not this one.
title: Upgrade to PleasantHint
description: The rename to PleasantHint from Mulling and thinking-loaders, and what changed in 1.0.
---

The library is now called PleasantHint. It was Mulling until 1.2, and thinking-loaders before 1.0. **Coming from Mulling 1.x?** Section 1 is all you need. **Coming from thinking-loaders 0.x?** Check all five sections.

## 1. The library is now called PleasantHint

| Now | Mulling (1.0 and 1.1) | thinking-loaders (0.x) |
| --- | --- | --- |
| `npm install pleasanthint` | `npm install mulling` | `npm install thinking-loaders` |
| `import … from 'pleasanthint'` (and `/core`, `/loaders`, `/react`, `/vue`, `/jsx`) | `import … from 'mulling'` | `import … from 'thinking-loaders'` |
| `<pleasant-hint>` | `<mulling-status>` | `<thinking-loader>` |
| `PleasantHint` | `Mulling` | `ThinkingLoader` (React and Vue) |
| `PleasantHintProps`, `PleasantHintRef`, `PleasantHintElement` | `MullingProps`, `MullingRef`, `MullingElement` | `ThinkingLoaderProps`, `ThinkingLoaderRef`, `ThinkingLoaderElement` |
| `PleasantHint.defineElement()` | `Mulling.defineElement()` | `ThinkingLoaders.defineElement()` (script tag) |
| `pleasanthint.umd.js` | `mulling.umd.js` | `thinking-loaders.umd.js` |

**Change now:** the package name and your imports. If you use the script tag, change its address and the `Mulling` global together:

```html
<!-- Before -->
<script src="https://cdn.jsdelivr.net/npm/mulling@1/dist/mulling.umd.js"></script>
<script>Mulling.defineElement();</script>

<!-- After -->
<script src="https://cdn.jsdelivr.net/npm/pleasanthint@1/dist/pleasanthint.umd.js"></script>
<script>PleasantHint.defineElement();</script>
```

**Change before 2.0:** the tag, component and type names. The old ones keep working until then: `<mulling-status>` and `<thinking-loader>` render exactly like `<pleasant-hint>`, and each logs one warning. CSS names change too, and the old ones keep working until 2.0:

| Now | Mulling (1.0 and 1.1) | thinking-loaders (0.x) |
| --- | --- | --- |
| `--pleasanthint-done`, `--pleasanthint-error`, `--pleasanthint-eye` | `--mulling-done`, `--mulling-error`, `--mulling-eye` | `--tl-done`, `--tl-error`, `--tl-eye` (set on your page) |
| `var(--pleasanthint-color)`, `var(--pleasanthint-duration)` | `var(--mulling-color)`, `var(--mulling-duration)` | `var(--tl-c)`, `var(--tl-dur)` (in custom loaders) |
| class `pleasanthint-animate` | class `mulling-animate` | class `tl-a` (in custom loaders) |

A custom loader that uses the old names logs one warning. Other class names inside loaders (now `pleasanthint-*`) are internal; don't style them.

## 2. Screen readers now use the shared announcer by default

`announce` defaults to `'polite'` (it was `'off'`). Changes are spoken through one hidden live region for the page, and each loader is a labeled image (`role="img"`) instead of its own `role="status"` element.

- **Most apps:** nothing to do. Remove any `announce: 'polite'` you added; it's now the default.
- **If your app already announces progress itself**, add `announce: 'off'` (attribute `announce="off"`). The loader is then its own `role="status"` element with its words as hidden text inside. Before 1.0 the words were only in `aria-label`, which most screen readers don't announce when it changes, so in practice 0.x was silent here.
- **Tests that query `role="status"`** on the loader should query `role="img"`, or the shared region: `[data-pleasanthint-announcer]`.

## 3. Removed exports

| Removed | Use instead |
| --- | --- |
| `loaders` | `allLoaders` (the definitions, which include name and description), or `registeredLoaders()` |
| `loaderTypes` | `allLoaders.map((l) => l.type)` |
| `baseCss`, `markCss`, `calmCss` | `coreCss`, or `cssFor([...loaders])` for exactly what some loaders need |

## 4. From 0.3 or earlier: loaders are registered

If you're coming from 0.3, `import 'pleasanthint'` still registers every loader, so nothing changes. To ship less, see [Bundle size](../../guides/bundle-size/). `LoaderType` accepts any name now, so custom loaders type-check; use `BuiltInLoaderType` where you want the strict list.

## 5. Orbit looks slightly different at small sizes

Its dots now have minimum sizes, so all three stay visible at 16–24px. If you have screenshot tests of your own app that include orbit at those sizes, update them.
