// Docs site for pleasanthint: a printed manual in soft green, blue and warm neutrals, in light and dark (src/styles/theme.css).
// The landing page (src/pages/index.astro) shares the look, but it's a page of its own with its own styles.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import starlight from '@astrojs/starlight';
import { defineConfig } from 'astro/config';
import starlightTypeDoc, { typeDocSidebarGroup } from 'starlight-typedoc';
import { codeThemes } from './src/code-themes.mjs';
import { sidebarGroups } from './src/data/nav.mjs';
import { socialImageAlt } from './src/data/social.mjs';

const lib = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
// The repository and published site come from package.json, so a fork only changes them there
// (and SITE_URL / SITE_BASE for where its own docs are deployed).
const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const repo = pkg.repository.url.replace(/^git\+/, '').replace(/\.git$/, '');
const home = new URL(pkg.homepage);
// GitHub Pages serves a project site from /<repo>/; set SITE_BASE='/' for a custom domain.
const site = process.env.SITE_URL ?? home.origin;
const base = process.env.SITE_BASE ?? home.pathname.replace(/\/$/, '');

export default defineConfig({
  site,
  base,
  integrations: [
    starlight({
      title: 'PleasantHint',
      description:
        'Thinking, searching, writing, done. Twelve small loaders with reduced-motion versions and screen-reader announcements built in.',
      favicon: '/favicon.svg',
      social: [{ icon: 'github', label: 'GitHub', href: repo }],
      editLink: { baseUrl: `${repo}/edit/main/site/` },
      customCss: ['./src/styles/fonts.css', './src/styles/theme.css'],
      head: [
        // The picture shown when a docs page is shared. The landing page adds its own.
        { tag: 'meta', attrs: { property: 'og:image', content: new URL(`${base.replace(/\/$/, '')}/og.png`, site).href } },
        { tag: 'meta', attrs: { property: 'og:image:width', content: '1200' } },
        { tag: 'meta', attrs: { property: 'og:image:height', content: '630' } },
        { tag: 'meta', attrs: { property: 'og:image:alt', content: socialImageAlt } },
        {
          // Runs before Starlight's theme script. Where storage is blocked (sandboxed frames, strict privacy
          // settings, some in-app browsers) even reading `localStorage` throws, which stopped the light/dark
          // switcher working at all. Swap in an in-memory store, so switching works and just isn't remembered.
          tag: 'script',
          content: `(()=>{try{const s=window.localStorage,k='__pleasanthint_probe__';s.setItem(k,k);s.removeItem(k)}catch{const m=new Map();const mem={getItem:(k)=>(m.has(k)?m.get(k):null),setItem:(k,v)=>{m.set(k,String(v))},removeItem:(k)=>{m.delete(k)},clear:()=>m.clear(),key:(i)=>[...m.keys()][i]??null,get length(){return m.size}};try{Object.defineProperty(window,'localStorage',{value:mem,configurable:true})}catch{}}})();`,
        },
      ],
      expressiveCode: {
        themes: codeThemes,
        // Shell commands render like every other code block: no terminal window frame, dots or empty title bar.
        defaultProps: { overridesByLang: { 'sh,bash,shell,zsh': { frame: 'none' } } },
        styleOverrides: {
          borderRadius: '0',
          borderWidth: '0px',
          codeBackground: 'var(--pale)',
          codeForeground: 'var(--text)',
          codeFontFamily: 'var(--mono)',
          codeFontSize: '0.92rem',
          codeLineHeight: '1.5',
          codePaddingInline: '1.25rem',
          codePaddingBlock: '1.05rem',
          uiFontFamily: 'var(--display)',
          frames: {
            frameBoxShadowCssValue: 'none',
            editorBackground: 'var(--pale)',
            terminalBackground: 'var(--pale)',
            editorTabBarBackground: 'transparent',
            editorActiveTabIndicatorTopColor: 'transparent',
          },
        },
      },
      routeMiddleware: './src/routeData.ts',
      components: {
        // The pause control for every loader on the page (WCAG 2.2.2) and the light/dark switcher.
        ThemeSelect: './src/components/HeaderControls.astro',
        // On phones, puts Pause motion and the theme switch at the top of the menu, not below every link.
        Sidebar: './src/components/Sidebar.astro',
        // The 404 page's message.
        Hero: './src/components/NotFound.astro',
      },
      plugins: [
        starlightTypeDoc({
          entryPoints: [
            lib('src/index.ts'),
            lib('src/core.ts'),
            lib('src/loaders/index.ts'),
            lib('src/react/index.ts'),
            lib('src/vue/index.ts'),
          ],
          // The library's source only: the reference documents src/, and test files must never stop the site
          // from starting (a test type error once did, on machines with @types/node installed).
          tsconfig: lib('tsconfig.build.json'),
          output: 'api',
          sidebar: { label: 'API reference', collapsed: true },
          typeDoc: {
            excludePrivate: true,
            excludeInternal: true,
            // An intro saying which module to open, merged above the module list, which shows each module's summary.
            readme: lib('site/api-intro.md'),
            mergeReadme: true,
            indexFormat: 'table',
            parametersFormat: 'table',
            interfacePropertiesFormat: 'list',
          },
        }),
      ],
      sidebar: [...sidebarGroups, typeDocSidebarGroup],
    }),
  ],
  vite: {
    // The site uses the library's source, so every demo shows exactly what's in the repo.
    resolve: { alias: { pleasanthint: lib('src/index.ts') } },
    server: { fs: { allow: [lib('')] } },
  },
});
