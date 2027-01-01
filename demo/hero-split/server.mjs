// Three mockups of the landing page's hero: the words beside the robot, a one-line headline above both (?hero=wide), and
// the robot without its box on full-width dots (?hero=dots).
// It passes every request to the site's dev server (npm --prefix site run dev) and adds the mockup's styles to the landing
// page, so the site itself doesn't change.
import { readFile } from 'node:fs/promises';
import http from 'node:http';
import net from 'node:net';

const port = Number(process.env.PORT ?? 4332);
const site = { host: 'localhost', port: Number(process.env.SITE_PORT ?? 4321) };
const home = '/pleasanthint/';
const upstreamHeaders = (headers) => ({ ...headers, host: `${site.host}:${site.port}`, 'accept-encoding': 'identity' });

// The site swaps the button's text for "Copied". The icon steps aside while it does.
const said = `<script>{const b=document.querySelector('.command button');new MutationObserver(()=>b.toggleAttribute('data-said',b.textContent!=='Copy')).observe(b,{childList:true})}</script>`;

const server = http.createServer(async (req, res) => {
  const { pathname, searchParams } = new URL(req.url, 'http://localhost');
  if (pathname === '/') return res.writeHead(302, { location: home }).end();
  if (['/__hero.css', '/__wide.css', '/__dots.css'].includes(pathname)) {
    return res.writeHead(200, { 'content-type': 'text/css', 'cache-control': 'no-store' }).end(await readFile(new URL(pathname.slice(3), import.meta.url)));
  }
  const upstream = http.request({ ...site, method: req.method, path: req.url, headers: upstreamHeaders(req.headers) }, (answer) => {
    if (pathname !== home || !String(answer.headers['content-type']).startsWith('text/html')) {
      res.writeHead(answer.statusCode, answer.headers);
      return answer.pipe(res);
    }
    const parts = [];
    answer.on('data', (part) => parts.push(part)).on('end', () => {
      // In the body, so it comes after the styles the dev server adds to the head.
      const sheets = { wide: ['hero', 'wide'], dots: ['dots'] }[searchParams.get('hero')] ?? ['hero'];
      const html = Buffer.concat(parts).toString()
        .replace(/<body([^>]*)>/, `<body$1>${sheets.map((name) => `<link rel="stylesheet" href="/__${name}.css">`).join('')}`)
        // Keeps "your AI" together, so the last line reads "your AI is doing".
        .replace('show what your AI is doing</h1>', sheets[0] === 'dots' ? 'show what your&nbsp;AI is doing</h1>' : '$&')
        .replace(/<\/body>(?![\s\S]*<\/body>)/, `${said}</body>`);
      const { 'content-length': _, ...headers } = answer.headers;
      res.writeHead(answer.statusCode, headers).end(html);
    });
  });
  upstream.on('error', () => res.writeHead(502, { 'content-type': 'text/plain' }).end(`The site isn't running on port ${site.port}. Start it with: npm --prefix site run dev`));
  req.pipe(upstream);
});
// Vite's live reload, so edits to the site show here too.
server.on('upgrade', (req, socket, head) => {
  const up = net.connect(site.port, site.host, () => {
    const headers = { ...req.headers, host: `${site.host}:${site.port}`, origin: `http://${site.host}:${site.port}` };
    up.write(`${req.method} ${req.url} HTTP/1.1\r\n${Object.entries(headers).map(([k, v]) => `${k}: ${v}`).join('\r\n')}\r\n\r\n`);
    up.write(head);
    socket.pipe(up).pipe(socket);
  });
  up.on('error', () => socket.destroy());
  socket.on('error', () => up.destroy());
});
server.listen(port, 'localhost', () => console.log(`Hero mockups: http://localhost:${port}${home} ${home}?hero=wide ${home}?hero=dots`));
