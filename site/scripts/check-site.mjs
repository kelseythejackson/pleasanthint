// Checks the built docs site: runs axe (WCAG 2.1 A and AA) on every page in light and dark mode, on desktop and phone, then checks
// that the interactive parts work. Fails on any violation, script error or broken control.
// Run after `npm run build` and `npm run build:site`: `npm run test:site` (from the repo root). It serves the
// built files itself, on a free port, so a running dev server doesn't get in the way.
import { existsSync, readdirSync, statSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, relative } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { chromium } from 'playwright-core';

const dist = new URL('../dist/', import.meta.url).pathname;

// Say what to build, instead of failing later with ENOENT. The beginner-path checks load the library's own
// script-tag build, so the library must be built too.
const missing = [
  [join(dist, 'index.html'), 'the docs site: run `npm run build:site`'],
  [new URL('../../dist/pleasanthint.umd.js', import.meta.url).pathname, 'the library: run `npm run build`'],
].filter(([file]) => !existsSync(file));
if (missing.length) {
  for (const [, what] of missing) console.error(`✗ Build ${what} first.`);
  process.exit(1);
}

// Serve the built files, unless BASE points at a site that's already running.
// (astro preview starts its server in a separate process group, which is awkward to stop reliably.)
const types = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.json': 'application/json',
  '.wasm': 'application/wasm',
};
const prefix = '/pleasanthint';
const server = process.env.BASE
  ? null
  : createServer(async (req, res) => {
      let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (!path.startsWith(prefix)) return res.writeHead(404).end();
      path = path.slice(prefix.length) || '/';
      if (path.endsWith('/')) path += 'index.html';
      try {
        const body = await readFile(join(dist, path));
        res.writeHead(200, { 'content-type': types[extname(path)] ?? 'application/octet-stream' }).end(body);
      } catch {
        res.writeHead(404).end();
      }
    });
// Port 0 = any free port: `npm run dev` holds 4321, and two fixed ports would collide.
if (server) await new Promise((resolve) => server.listen(0, resolve));
const base = process.env.BASE ?? `http://localhost:${server.address().port}/pleasanthint`;
const stopServer = () => server?.close();

const pages = [];
(function walk(dir) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (f === 'index.html') pages.push(`/${relative(dist, dir)}/`.replace('//', '/'));
  }
})(dist);

let failures = 0;

// Links (content audit): every internal link reaches a page and, if it has one, an anchor on that page;
// every page is reachable from the menu or another page. Checked on the built HTML, without a browser.
{
  const html = {};
  for (const path of pages) html[path] = await readFile(join(dist, path, 'index.html'), 'utf8');
  const ids = (s) => new Set([...s.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  const linkedTo = new Set();
  let checked = 0;
  for (const [from, s] of Object.entries(html)) {
    // Code samples aren't links, even when they contain href="…".
    const body = s.replace(/<pre[\s\S]*?<\/pre>/g, '').replace(/<code[\s\S]*?<\/code>/g, '');
    for (const [, href] of body.matchAll(/<a\s[^>]*href="([^"]+)"/g)) {
      if (/^(https?:|mailto:|javascript:)/.test(href)) continue;
      const url = new URL(href.replaceAll('&amp;', '&'), `http://x${prefix}${from}`);
      if (!url.pathname.startsWith(prefix)) continue;
      let path = url.pathname.slice(prefix.length) || '/';
      if (/\.[a-z0-9]+$/i.test(path) && !path.endsWith('.html')) continue; // a file, such as the sitemap
      path = path.replace(/index\.html$/, '');
      if (!path.endsWith('/')) path += '/';
      checked++;
      if (!(path in html)) {
        failures++;
        console.log(`✗ broken link on ${from}: ${href}`);
        continue;
      }
      if (path !== from) linkedTo.add(path);
      const hash = decodeURIComponent(url.hash.slice(1));
      if (hash && hash !== '_top' && !ids(html[path]).has(hash)) {
        failures++;
        console.log(`✗ link to a missing anchor on ${from}: ${href}`);
      }
    }
  }
  // llms.txt and llms-full.txt (built by site/src/llms.ts): both exist, and every link in them to the docs
  // reaches a page and anchor. Their links are full URLs to the published site, so only the path is checked.
  const siteHost = new URL(
    process.env.SITE_URL ?? JSON.parse(await readFile(new URL('../../package.json', import.meta.url), 'utf8')).homepage,
  ).host;
  for (const file of ['llms.txt', 'llms-full.txt']) {
    if (!existsSync(join(dist, file))) {
      failures++;
      console.log(`✗ ${file} is missing from the built site`);
      continue;
    }
    // Code samples aren't links.
    const text = (await readFile(join(dist, file), 'utf8')).replace(/^(`{3,}|~{3,})[\s\S]*?^\1/gm, '');
    for (const [, href] of text.matchAll(/\]\((https?:[^)\s]+)\)/g)) {
      const url = new URL(href);
      if (url.host !== siteHost || !url.pathname.startsWith(`${prefix}/`)) continue;
      const path = url.pathname.slice(prefix.length);
      if (/\.txt$/.test(path)) {
        if (!existsSync(join(dist, path))) {
          failures++;
          console.log(`✗ broken link in ${file}: ${href}`);
        }
        continue;
      }
      checked++;
      if (!(path in html)) {
        failures++;
        console.log(`✗ broken link in ${file}: ${href}`);
        continue;
      }
      const hash = decodeURIComponent(url.hash.slice(1));
      if (hash && !ids(html[path]).has(hash)) {
        failures++;
        console.log(`✗ link to a missing anchor in ${file}: ${href}`);
      }
    }
  }
  const orphans = pages.filter((p) => p !== '/' && !p.startsWith('/404') && !linkedTo.has(p));
  for (const p of orphans) {
    failures++;
    console.log(`✗ orphaned page: nothing links to ${p}`);
  }
  if (!failures) console.log(`✓ ${checked} internal links resolve; every page is linked from somewhere`);
}

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
// Every page in both themes, at both widths: the header, menu and contents list are different on a phone.
const looks = ['light', 'dark'].flatMap((theme) => [
  { theme, on: 'desktop', viewport: { width: 1440, height: 900 } },
  { theme, on: 'phone', viewport: { width: 390, height: 844 } },
]);
// The search button shows ⌘ K on a Mac and Ctrl K elsewhere, and axe judges the two differently. Light pages run as a
// Mac and dark ones as Linux, so both are checked whichever computer this runs on.
const keyboards = { light: 'MacIntel', dark: 'Linux x86_64' };
const useKeyboard = (target, platform) =>
  target.addInitScript((p) => Object.defineProperty(Navigator.prototype, 'platform', { get: () => p }), platform);
const contexts = await Promise.all(
  looks.map(async ({ theme, viewport }) => {
    const ctx = await browser.newContext({ colorScheme: theme, viewport });
    await ctx.addInitScript((t) => localStorage.setItem('starlight-theme', t), theme);
    await useKeyboard(ctx, keyboards[theme]);
    return ctx;
  }),
);
const queue = process.env.SKIP_AXE
  ? []
  : pages.flatMap((path) => looks.map(({ theme, on }, i) => ({ path, ctx: contexts[i], look: `${theme} ${on}` })));
// Several pages at a time: one by one, this takes minutes.
const TABS = 6;
await Promise.all(
  Array.from({ length: TABS }, async () => {
    for (let job = queue.shift(); job; job = queue.shift()) {
      const { path, ctx, look } = job;
      const page = await ctx.newPage();
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(base + path, { waitUntil: 'load' });
      await page.waitForTimeout(150);
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      for (const v of violations) {
        failures++;
        console.log(`✗ ${look} ${path} ${v.id} (${v.impact}): ${v.help}`);
        for (const n of v.nodes.slice(0, 3)) console.log(`    ${n.target.join(' ')} ${n.failureSummary?.split('\n')[1] ?? ''}`);
      }
      for (const e of errors) {
        failures++;
        console.log(`✗ ${look} ${path} script error: ${e}`);
      }
      const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (over > 0) {
        failures++;
        console.log(`✗ ${look} ${path} scrolls sideways (${over}px over)`);
      }
      await page.close();
    }
  }),
);
for (const ctx of contexts) await ctx.close();
// Behavior: the controls do what they say.
const check = (ok, what) => {
  if (!ok) failures++;
  console.log(`${ok ? '✓' : '✗'} ${what}`);
};
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.goto(`${base}/`, { waitUntil: 'load' });
  // The landing page's header has the pause control itself, at every width.
  const pause = page.locator('[data-pause-all]').filter({ visible: true });
  check((await pause.count()) === 1, 'landing (mobile): exactly one pause control is visible, without opening a menu');
  await pause.click();
  const allPaused = await page.$$eval('pleasant-hint', (els) => els.every((el) => el.hasAttribute('paused')));
  check(
    allPaused && (await pause.textContent()).trim() === 'Resume motion',
    'landing: pause stops every loader and the control then says “Resume motion”',
  );
  await page.reload({ waitUntil: 'load' });
  check(
    await page.$$eval('pleasant-hint', (els) => els.every((el) => el.hasAttribute('paused'))),
    'landing: the pause choice is remembered on the next page',
  );
  const notice = page.locator('.site-paused-notice');
  check(await notice.isVisible(), 'a page that opens paused says so');
  await notice.getByRole('button', { name: 'Resume' }).click();
  check(
    (await notice.count()) === 0 && (await page.$$eval('pleasant-hint', (els) => els.every((el) => !el.hasAttribute('paused')))),
    'the notice’s Resume button restarts the loaders and closes the notice',
  );
  // The figure keeps room for the tallest chat, so choosing a state never moves the page below it.
  const heights = new Set();
  for (const state of ['thinking', 'searching', 'writing', 'done', 'error']) {
    await page.locator(`#states [data-state=${state}]`).click();
    await page.waitForTimeout(100);
    heights.add(await page.evaluate(() => document.documentElement.scrollHeight));
  }
  check(heights.size === 1, `landing (mobile): the page stays the same height in every state (${[...heights].join(', ')}px)`);
  for (const width of [320, 390, 768]) {
    await page.setViewportSize({ width, height: 800 });
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    check(over <= 0, `landing (${width}px): no sideways scrolling (${over}px over)`);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  {
    // UX audit m3: on a phone, long code lines wrap instead of being cut off.
    const p2 = await ctx.newPage();
    await p2.goto(`${base}/start/installation/`, { waitUntil: 'load' });
    const clipped = await p2.$$eval('.expressive-code pre', (pres) => pres.filter((p) => p.scrollWidth > p.clientWidth + 1).length);
    check(clipped === 0, `mobile: no code block is cut off on Installation (${clipped} clipped)`);
    await p2.close();
  }
  // At mobile widths the docs' header controls move into the menu (UX audit M6).
  await page.goto(`${base}/guides/ai-states/`, { waitUntil: 'load' });
  const menu = page.getByRole('button', { name: 'Menu' });
  check(await menu.isVisible(), 'docs (mobile): there is a menu button');
  const searchName = await page.locator('button[data-open-modal]').getAttribute('aria-label');
  check(searchName === 'Search', `docs (mobile): the search button, an icon, is named for screen readers (${searchName})`);
  await menu.click();
  const nav = page.locator('#starlight__sidebar');
  check(
    (await nav.getByRole('link', { name: 'Quick start' }).isVisible()) &&
      (await nav.locator('starlight-theme-select select').isVisible()) &&
      (await nav.locator('[data-pause-all]').isVisible()),
    'docs (mobile): the menu has the navigation, the theme switch and the pause control',
  );
  await ctx.close();
}
{
  // Desktop: one pause control, in the header, labeled with words.
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(`${base}/`, { waitUntil: 'load' });
  const pause = page.locator('[data-pause-all]').filter({ visible: true });
  check(
    (await pause.count()) === 1 && (await pause.textContent()).trim() === 'Pause motion',
    'landing (desktop): exactly one pause control is visible, labeled “Pause motion”',
  );
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(wide <= 0, `landing (desktop): no sideways scrolling (${wide}px over)`);
  // A link to one loader opens the playground with it.
  await page.goto(`${base}/guides/loaders/?loader=orbit#playground`, { waitUntil: 'load' });
  check(
    (await page.inputValue('[data-play] select[name=type]')) === 'orbit' &&
      (await page.getAttribute('[data-play] pleasant-hint', 'type')) === 'orbit',
    'playground: ?loader=orbit opens it with that loader',
  );
  // The search button shows its shortcut on wide screens, so its name has to include it (WCAG 2.5.3).
  for (const [platform, name] of [
    [keyboards.light, 'Search ⌘ K'],
    [keyboards.dark, 'Search Ctrl K'],
  ]) {
    const docs = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await useKeyboard(docs, platform);
    await docs.goto(`${base}/guides/loaders/`, { waitUntil: 'load' });
    const named = await docs.getByRole('button', { name, exact: true }).count();
    check(named === 1, `docs (desktop): the search button's name matches what it shows (${name})`);
    await docs.close();
  }
  // On a docs page, with the sidebar, the paused notice must be on top and clickable.
  await page.evaluate(() => sessionStorage.setItem('pleasanthint-site-paused', '1'));
  await page.goto(`${base}/guides/ai-states/`, { waitUntil: 'load' });
  const resume = page.locator('.site-paused-notice button');
  const at = await resume.boundingBox();
  const onTop =
    at && (await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest('.site-paused-notice') != null, [at.x + 4, at.y + 4]));
  check(onTop, 'docs page (desktop): the paused notice is visible above the sidebar');
  await page.evaluate(() => sessionStorage.setItem('pleasanthint-site-paused', '0'));
  await page.close();
}
{
  const ctx = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto(`${base}/`, { waitUntil: 'load' });
  await page.waitForTimeout(3400); // longer than the first state lasts
  const still = await page.getAttribute('#cue', 'state');
  await page.locator('#states [data-state=done]').click();
  const chosen = await page.getAttribute('#cue', 'state');
  check(still === 'thinking' && chosen === 'done', `landing: nothing plays by itself under reduced motion (${still}, then ${chosen})`);
  const locked = await page.locator('#reduced').isDisabled();
  await page.locator('#replay').click();
  check(
    locked && (await page.locator('#spoken .current').textContent()) === '“Thinking”',
    'landing: under reduced motion the switch shows the system setting, and the announcements can still be played',
  );
  await ctx.close();
}
{
  // The landing page and the docs share one light/dark choice, and Auto follows the system.
  const ctx = await browser.newContext({ colorScheme: 'light' });
  const page = await ctx.newPage();
  const theme = () => page.evaluate(() => document.documentElement.dataset.theme);
  await page.goto(`${base}/`, { waitUntil: 'load' });
  const seen = [await theme()];
  await page.selectOption('#theme', 'dark');
  seen.push(await theme());
  await page.goto(`${base}/guides/ai-states/`, { waitUntil: 'load' });
  seen.push(await theme());
  await page.locator('starlight-theme-select select').filter({ visible: true }).first().selectOption('light');
  await page.goto(`${base}/`, { waitUntil: 'load' });
  seen.push(await theme(), await page.inputValue('#theme'));
  check(seen.join() === 'light,dark,dark,light,light', `landing: the theme carries over to the docs and back (${seen.join()})`);
  await page.selectOption('#theme', '');
  await page.emulateMedia({ colorScheme: 'dark' });
  const followed = await page
    .waitForFunction(() => document.documentElement.dataset.theme === 'dark', null, { timeout: 2000 })
    .then(
      () => true,
      () => false,
    );
  check(followed, 'landing: the Auto theme follows the system setting');
  await ctx.close();
}
{
  // Storage blocked, as in a sandboxed frame or with strict privacy settings: the theme must still switch.
  const ctx = await browser.newContext({ colorScheme: 'light' });
  await ctx.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() {
        throw new DOMException('The operation is insecure.', 'SecurityError');
      },
    });
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`${base}/guides/ai-states/`, { waitUntil: 'load' });
  const select = page.locator('starlight-theme-select select').filter({ visible: true }).first();
  const seen = [];
  for (const v of ['dark', 'light', 'dark']) {
    await select.selectOption(v);
    seen.push(await page.evaluate(() => document.documentElement.dataset.theme));
  }
  check(
    seen.join() === 'dark,light,dark' && errors.length === 0,
    `theme switcher works with storage blocked (${seen.join()}${errors.length ? `; errors: ${errors.join(' | ')}` : ''})`,
  );
  await page.goto(`${base}/`, { waitUntil: 'load' });
  await page.selectOption('#theme', 'dark');
  const landing = await page.evaluate(() => document.documentElement.dataset.theme);
  check(
    landing === 'dark' && errors.length === 0,
    `landing: the theme switcher works with storage blocked (${[landing, ...errors].join()})`,
  );
  await ctx.close();
}
{
  const page = await browser.newPage();
  await page.goto(`${base}/guides/loaders/`, { waitUntil: 'load' });
  await page.selectOption('[data-play] select[name=type]', 'coil');
  await page.locator('[data-play] [data-state="writing"]').click();
  await page.locator('[data-play] input[name=paused]').check();
  const snippet = await page.locator('[data-snippet]').textContent();
  check(
    snippet === '<pleasant-hint state="writing" size="96" paused></pleasant-hint>',
    `playground: the snippet matches the controls (${snippet})`,
  );
  const live = await page.$eval('[data-play] pleasant-hint', (el) => [el.getAttribute('state'), el.hasAttribute('paused')].join());
  check(live === 'writing,true', 'playground: the live loader matches the controls');
  // UX audit M5: the Loader menu chooses the state's loader, the code comes in every framework, and color has a contrast hint.
  await page.selectOption('[data-play] select[name=type]', 'scribble');
  check(
    (await page.locator('[data-snippet]').textContent()) ===
      '<pleasant-hint state="writing" loader-writing="scribble" size="96" paused></pleasant-hint>',
    'playground: with a state set, the Loader menu sets that state’s loader',
  );
  await page.getByRole('tab', { name: 'React' }).click();
  check(
    (await page.locator('[data-snippet]').textContent()) ===
      `<PleasantHint state="writing" states={{ writing: 'scribble' }} size={96} paused />`,
    'playground: the React tab shows the same options as props',
  );
  await page.locator('[data-play] input[type=color]').fill('#f4f4f5');
  const hint = await page.locator('[data-contrast]').textContent();
  check(/too faint/.test(hint ?? ''), `playground: a faint color gets a contrast warning (${hint})`);
  await page.reload({ waitUntil: 'load' });
  check(
    (await page.getByRole('tab', { name: 'React' }).getAttribute('aria-selected')) === 'true',
    'playground: the framework choice is remembered',
  );
  // UX audit m1–m4.
  await page.goto(`${base}/reference/stability/`, { waitUntil: 'load' });
  const stabilityToc = await page.locator('starlight-toc').count();
  await page.goto(`${base}/reference/options/`, { waitUntil: 'load' });
  check(stabilityToc === 0 && (await page.locator('starlight-toc').count()) > 0, 'contents: shown only on pages with 2+ headings');
  check(
    await page.$$eval('#type, #state, #size, #color, #speed, #reduced-motion, #max-fps', (els) => els.length === 7),
    'options: every option has its own link target',
  );
  await page.goto(`${base}/`, { waitUntil: 'load' });
  const heard = () =>
    page.$$eval('[data-pleasanthint-announcer]', (rs) =>
      rs
        .map((r) => r.textContent)
        .join('')
        .trim(),
    );
  await page.waitForTimeout(700); // longer than the announcer's 250ms gathering
  const onLoad = await heard();
  // The chat's states are one tab stop. Arrow keys choose, and the loader, the words and the code follow.
  await page.locator('#states [aria-checked=true]').focus();
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(700);
  const chat = await page.evaluate(() =>
    [
      document.activeElement?.getAttribute('data-state'),
      document.querySelector('#cue').getAttribute('state'),
      document.querySelector('#says').textContent,
      document.querySelector('#state-code').textContent,
    ].join(' | '),
  );
  const tabStops = await page.$$eval('#states [role=radio]', (bs) => bs.filter((b) => b.tabIndex === 0).length);
  check(
    chat === 'searching | searching | Searching nearby cafés | state="searching"' && tabStops === 1,
    `landing: the chat's states are one tab stop and arrow keys choose (${chat}, ${tabStops} tab stop)`,
  );
  const afterUse = await heard();
  check(
    onLoad === '' && afterUse === 'Searching nearby cafés',
    `landing: silent on load, and speaks once the chat is used ("${onLoad}" → "${afterUse}")`,
  );
  // The screen opens to fit the answer.
  const tall = () => page.locator('#chat').evaluate((el) => Math.round(el.getBoundingClientRect().height));
  const short = await tall();
  await page.locator('#states [data-state=done]').click();
  await page.waitForTimeout(700); // longer than the 0.5s it takes
  const opened = await tall();
  const fits = await page.locator('#chat').evaluate((el) => el.scrollHeight <= el.clientHeight + 1);
  check(opened > short && fits, `landing: the screen opens to fit the answer (${short}px → ${opened}px)`);
  // Choosing a loader gives code that names it.
  await page.locator('#loaders [role=radio]', { hasText: 'Scribble' }).click();
  const named = await page.locator('#loader-code').textContent();
  check(
    named === '<pleasant-hint state="writing" loader-writing="scribble"></pleasant-hint>',
    `landing: choosing a loader shows the code for it (${named})`,
  );
  // The accessibility figure: the switch holds its loader still, and Replay speaks the changes in order.
  await page.locator('#reduced').click();
  const held = await page.locator('#opened pleasant-hint').getAttribute('reduced-motion');
  await page.locator('#replay').click();
  await page.waitForFunction(() => document.querySelector('#spoken .current')?.textContent === '“Searching”', null, { timeout: 5000 });
  check(held === 'true', 'landing: the accessibility figure holds still when asked, and Replay speaks each change');
  // UX audit M2: the quick start shows the whole flow live.
  await page.goto(`${base}/start/quick-start/`, { waitUntil: 'load' });
  const demo = page.locator('[data-stream]');
  const ask = demo.getByRole('button', { name: 'Ask', exact: true });
  await ask.focus();
  await ask.press('Enter');
  const eyes = () => page.locator('[data-held]:has([data-stream]) [data-eyes]').innerHTML();
  const thinkingEyes = await eyes();
  const seen = new Set();
  for (let i = 0; i < 60 && !seen.has('done'); i++) {
    seen.add(await demo.locator('pleasant-hint').getAttribute('state'));
    await page.waitForTimeout(100);
  }
  check(
    ['thinking', 'searching', 'writing', 'done'].every((s) => seen.has(s)) &&
      (await page.evaluate(() => document.activeElement?.textContent)) === 'Ask',
    `quick start: the demo goes through every state and keeps keyboard focus (${[...seen].join(' → ')})`,
  );
  await page.waitForTimeout(600); // longer than the 0.46s the eyes take
  check((await eyes()) !== thinkingEyes, 'quick start: the robot’s eyes follow the answer');
  await page.close();
}
{
  // The beginner path: what a user copies from the landing page and Installation
  // must work when pasted into a blank HTML file. The CDN is stood in for by the library's own build, served
  // the way jsDelivr serves it (by extension, with nosniff), so a file browsers won't run fails here too.
  const umd = new URL('../../dist/', import.meta.url).pathname;
  const cdnTypes = { '.js': 'application/javascript; charset=utf-8' };
  const ctx = await browser.newContext();
  await ctx.route('https://cdn.jsdelivr.net/npm/**', async (route) => {
    const file = new URL(route.request().url()).pathname.replace(/^\/npm\/pleasanthint@[^/]+\/dist\//, '');
    try {
      const body = await readFile(join(umd, file));
      await route.fulfill({
        body,
        headers: { 'content-type': cdnTypes[extname(file)] ?? 'application/node', 'x-content-type-options': 'nosniff' },
      });
    } catch {
      await route.fulfill({ status: 404 });
    }
  });
  const page = await ctx.newPage();
  const copied = {};
  let streamingHtml;
  await page.goto(`${base}/`, { waitUntil: 'load' });
  // The landing page's three steps, with "Script tag" chosen, pasted one after another.
  await page.locator('#frameworks').getByRole('radio', { name: 'Script tag' }).click();
  const steps = await page.$$eval('.steps pre code', (cs) => cs.map((c) => c.textContent));
  copied['landing script tag'] = `${steps[0]}\n${steps[1]}\n<script>\n${steps[2]}\n</script>`;
  const install = await page.locator('#install').textContent();
  check(install === 'npm install pleasanthint', `landing: the hero shows the install command (${install})`);
  // Stream a response: its HTML example must stay silent until someone asks (critique 2026-11-23: a hidden,
  // state-less loader used to say "Loading" on page load).
  await page.goto(`${base}/guides/streaming/`, { waitUntil: 'load' });
  streamingHtml = (
    await page.$$eval('.expressive-code button[data-code]', (bs) => bs.map((b) => b.dataset.code.replace(/\u007f/g, '\n')))
  ).find((c) => c.includes('<form id="ask">') && c.includes('<script src='));
  // Installation owns setup; the quick start starts from an installed PleasantHint, so only Installation's snippet is pasted.
  for (const [name, path] of [['Installation', '/start/installation/']]) {
    await page.goto(base + path, { waitUntil: 'load' });
    const code = await page.$$eval('.expressive-code button[data-code]', (bs) => bs.map((b) => b.dataset.code.replace(/\u007f/g, '\n')));
    copied[name] = code.find((c) => c.includes('<script src='));
  }
  for (const [name, snippet] of Object.entries(copied)) {
    const runner = await ctx.newPage();
    await runner.route('https://blank.example/', (r) => r.fulfill({ contentType: 'text/html', body: `<!doctype html>${snippet ?? ''}` }));
    await runner.goto('https://blank.example/', { waitUntil: 'load' });
    const works = await runner
      .waitForFunction(() => document.querySelector('pleasant-hint')?.shadowRoot?.childElementCount, null, { timeout: 3000 })
      .then(
        () => true,
        () => false,
      );
    // Defined is not enough: half a second in, a working state must be showing (critique 2026-11-23: a snippet
    // that set every state in one tick showed only a still check mark).
    const showing = works
      ? await runner.evaluate(
          () =>
            new Promise((resolve) =>
              setTimeout(() => {
                const s = document.querySelector('pleasant-hint')?.getAttribute('state');
                // A snippet that shows words next to the loader must show them, not an empty span.
                const words = document.getElementById('words');
                resolve((!s || ['thinking', 'searching', 'writing'].includes(s)) && words?.textContent.trim() !== '');
              }, 500),
            ),
        )
      : false;
    check(works && showing, `beginner path: the ${name} snippet works pasted into a blank HTML page, and shows a working state`);
    await runner.close();
  }
  {
    const runner = await ctx.newPage();
    await runner.route('https://blank.example/', (r) =>
      r.fulfill({ contentType: 'text/html', body: `<!doctype html>${streamingHtml ?? ''}` }),
    );
    await runner.goto('https://blank.example/', { waitUntil: 'load' });
    const defined = await runner
      .waitForFunction(() => document.querySelector('pleasant-hint')?.shadowRoot?.childElementCount, null, { timeout: 3000 })
      .then(
        () => true,
        () => false,
      );
    await runner.waitForTimeout(700); // longer than the announcer's 250ms gathering
    const heard = await runner.$$eval('[data-pleasanthint-announcer]', (rs) =>
      rs
        .map((r) => r.textContent)
        .join('')
        .trim(),
    );
    check(
      streamingHtml && defined && heard === '',
      `streaming: the HTML example stays silent on page load, until someone asks${heard ? ` (heard "${heard}")` : ''}`,
    );
    await runner.close();
  }
  {
    // Is PleasantHint right for you? (start/introduction): its stepping demo is silent (decorative), so nothing is announced on load or while it steps.
    await page.goto(`${base}/start/introduction/`, { waitUntil: 'load' });
    await page.waitForTimeout(2600); // past the first automatic step
    const heard = await page.$$eval('[data-pleasanthint-announcer]', (rs) =>
      rs
        .map((r) => r.textContent)
        .join('')
        .trim(),
    );
    const stepped = await page.$eval('[data-stepper] pleasant-hint', (el) => el.getAttribute('state'));
    check(
      heard === '' && stepped === 'searching',
      `introduction: the demo steps on its own and says nothing (${stepped}${heard ? `, heard "${heard}"` : ''})`,
    );
  }
  await ctx.close();
}

await browser.close();
console.log(
  failures
    ? `\n${failures} problem(s)`
    : process.env.SKIP_AXE
      ? '✓ behavior checks pass (axe skipped)'
      : `✓ ${pages.length} pages × 2 themes, on desktop and phone: no WCAG 2.1 AA violations, no script errors, no sideways scrolling`,
);
stopServer();
process.exit(failures ? 1 : 0);
