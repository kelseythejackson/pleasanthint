// Shows the real site in the type pairings it was chosen from, without changing the site. It passes every request to the site's dev server
// (npm --prefix site run dev) and adds fonts, a stylesheet and a switcher to each page.
// The fonts come from Google Fonts while you look; the pairing you choose would be self-hosted, like today's.
import { readFile } from 'node:fs/promises';
import http from 'node:http';
import net from 'node:net';
import { overview } from './overview.mjs';
import { pairings } from './pairings.mjs';

const port = Number(process.env.PORT ?? 4330);
const site = { host: 'localhost', port: Number(process.env.SITE_PORT ?? 4321) };
const home = '/pleasanthint/';
const docs = '/pleasanthint/start/quick-start/';
const file = (name) => readFile(new URL(name, import.meta.url), 'utf8');

// Recursive and Archivo are each one variable font. Each setting is asked for on its own, and gets its own name.
const fonts = [
  ['Sofia+Sans+Extra+Condensed:wght@400..900'], ['Sofia+Sans:wght@400..800'], ['Sometype+Mono:wght@400..700'],
  ['Archivo:wdth,wght@125,400..800', 'Archivo Expanded'], ['Archivo:wght@400..800'], ['Martian+Mono:wdth,wght@87.5,400..700'],
  ['Rokkitt:wght@400..900'], ['Cabin:wght@400..700'], ['Courier+Prime:wght@400;700'],
  ['Recursive:slnt,wght,CASL,CRSV,MONO@0,300..1000,1,0,0', 'Recursive Casual'],
  ['Recursive:slnt,wght,CASL,CRSV,MONO@0,300..1000,0,0,0'],
  ['Recursive:slnt,wght,CASL,CRSV,MONO@0,300..1000,0,0,1', 'Recursive Mono'],
];
const today = [['National Park', 'national-park', '200 800'], ['Literata', 'literata', '400 700']]
  .map(([name, slug, weight]) => `@font-face{font-family:"${name}";src:url("/src/fonts/${slug}-latin-wght-normal.woff2") format("woff2");font-weight:${weight};font-display:swap}`)
  .join('\n');
let sheet;
const fontSheet = () => (sheet ??= Promise.all(fonts.map(async ([family, rename]) => {
  const res = await fetch(`https://fonts.googleapis.com/css2?family=${family}&display=swap`, {
    headers: { 'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36' },
  });
  if (!res.ok) throw new Error(`Google Fonts answered ${res.status} for ${family}`);
  // Latin only, like the site's own fonts.
  const css = (await res.text()).split('/* ').filter((part) => part.startsWith('latin */')).map((part) => part.slice(8)).join('');
  return rename ? css.replace(/font-family: '[^']+'/g, `font-family: '${rename}'`) : css;
})).then((all) => [today, ...all].join('\n'), (error) => { sheet = undefined; throw error; }));

const send = (res, type, body, status = 200) => res.writeHead(status, { 'content-type': `${type}; charset=utf-8`, 'cache-control': 'no-store' }).end(body);

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  try {
    if (url.pathname === '/') return send(res, 'text/html', overview({ pairings, home, docs }));
    if (url.pathname === '/__type/fonts.css') return send(res, 'text/css', await fontSheet());
    if (url.pathname === '/__type/pairings.css') return send(res, 'text/css', await file('pairings.css'));
    if (url.pathname === '/__type/switcher.js') return send(res, 'text/javascript', await file('switcher.js'));
  } catch (error) {
    return send(res, 'text/plain', String(error), 502);
  }
  const upstream = http.request({ ...site, method: req.method, path: req.url, headers: { ...req.headers, host: `${site.host}:${site.port}`, 'accept-encoding': 'identity' } }, (answer) => {
    if (!String(answer.headers['content-type']).startsWith('text/html')) {
      res.writeHead(answer.statusCode, answer.headers);
      return answer.pipe(res);
    }
    const parts = [];
    answer.on('data', (part) => parts.push(part)).on('end', () => {
      const asked = url.searchParams.get('type');
      const pair = pairings.some((p) => p.id === asked) ? asked : 'now';
      const where = url.pathname === home ? 'landing' : 'docs';
      const html = Buffer.concat(parts).toString()
        .replace(/<html\b/, `<html data-pair="${pair}" data-site="${where}"`)
        .replace('</head>', '<link rel="stylesheet" href="/__type/fonts.css"><link rel="stylesheet" href="/__type/pairings.css"></head>')
        .replace(/<\/body>(?![\s\S]*<\/body>)/, `<script>window.__pairs=${JSON.stringify({ pairings, home, docs })}</script><script src="/__type/switcher.js"></script></body>`);
      const { 'content-length': _, ...headers } = answer.headers;
      res.writeHead(answer.statusCode, headers).end(html);
    });
  });
  upstream.on('error', () => send(res, 'text/plain', `The site isn't running on port ${site.port}. Start it with: npm --prefix site run dev`, 502));
  req.pipe(upstream);
});
// Vite's live reload, so edits to the site show here too.
server.on('upgrade', (req, socket, head) => {
  const up = net.connect(site.port, site.host, () => {
    const headers = { ...req.headers, host: `${site.host}:${site.port}`, origin: `http://${site.host}:${site.port}` };
    up.write(`${req.method} ${req.url} HTTP/1.1\r\n${Object.entries(headers).map(([k, v]) => `${k}: ${v}`).join('\r\n')}\r\n\r\n`);
    up.write(head);
    up.pipe(socket).pipe(up);
  });
  up.on('error', () => socket.destroy());
  socket.on('error', () => up.destroy());
});
server.listen(port, 'localhost', () => console.log(`Type pairings: http://localhost:${port}/`));
