// Saves a still as a PNG: the Dribbble ones at 1600 × 1200 and 2×, the social image at 1200 × 630.
//   node demo/dribbble/cover.mjs          → demo/dribbble/pleasanthint-cover.png
//   node demo/dribbble/cover.mjs states   → demo/dribbble/pleasanthint-states.png
//   node demo/dribbble/cover.mjs specs    → demo/dribbble/pleasanthint-specs.png
//   node demo/dribbble/cover.mjs og       → site/public/og.png
// Needs Chrome (set CHROME_PATH, or install Playwright's Chromium).
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { createServer } from 'vite';

const here = fileURLToPath(new URL('.', import.meta.url));
const STILLS = ['cover', 'states', 'specs', 'og'];
const name = process.argv[2] ?? 'cover';
if (!STILLS.includes(name)) throw new Error(`There's no "${name}" still. Choose one of: ${STILLS.join(', ')}.`);
const social = name === 'og';
const out = social ? join(here, '../../site/public/og.png') : join(here, `pleasanthint-${name}.png`);
const size = social ? { viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 } : { viewport: { width: 1600, height: 1200 }, deviceScaleFactor: 2 };

const server = await createServer({ root: here, configFile: join(here, 'vite.config.ts'), logLevel: 'error', server: { port: 5183 } });
await server.listen();
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });

try {
  const page = await browser.newPage({ ...size, reducedMotion: 'no-preference' });
  const problems = [];
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('console', (m) => m.type() === 'error' && problems.push(m.text()));
  await page.goto(`${server.resolvedUrls.local[0]}${name}.html`);
  await page.waitForSelector('html[data-ready]', { state: 'attached', timeout: 10_000 }).catch(() => problems.push("The page didn't finish loading."));
  if (problems.length) throw new Error(`The page reported errors:\n${problems.join('\n')}`);
  await page.screenshot({ type: 'png', path: out });
  console.log(`wrote ${out}`);
} finally {
  await browser.close();
  await server.close();
}
