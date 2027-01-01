export const overview = ({ pairings, home, docs }) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>PleasantHint: type pairings</title>
<link rel="stylesheet" href="/__type/fonts.css"><link rel="stylesheet" href="/__type/pairings.css">
<style>
  * { box-sizing: border-box; }
  body { margin: 0; padding: 40px clamp(18px, 4.6vw, 76px) 90px; background: #fbf8f3; color: #2f2b26; font: 400 18px/1.6 "Literata", Georgia, serif; }
  header p { max-width: 40em; margin: 10px 0 0; }
  h1, h2 { margin: 0; color: #3f5a4c; line-height: 1.05; text-wrap: balance; }
  h1 { font: 800 56px/1 "National Park", sans-serif; }
  section { margin-top: 76px; padding-top: 24px; border-top: 1.5px solid #3f5a4c; }
  .about { display: grid; grid-template-columns: 1fr 1.4fr; gap: 14px 60px; align-items: start; margin-bottom: 26px; }
  h2 { font-family: var(--display); font-weight: 800; font-size: calc(var(--h2, 1) * 68px); }
  .about p { max-width: 40em; margin: 0 0 8px; font-family: var(--body); }
  .fonts { font-weight: 700; }
  .views { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
  .views a { color: #3f5a4c; text-underline-offset: 4px; }
  .frame { position: relative; aspect-ratio: 1440 / 960; margin-bottom: 8px; overflow: hidden; border: 1.5px solid #3f5a4c; }
  iframe { position: absolute; top: 0; left: 0; width: 1440px; height: 960px; border: 0; transform-origin: 0 0; pointer-events: none; }
  a:focus-visible { outline: 3px solid #3f5a4c; outline-offset: 3px; }
  @media (max-width: 900px) { .about, .views { grid-template-columns: 1fr; } }
</style></head><body>
<header><h1>Type pairings</h1>
<p>Each picture is the real page, with only the type changed. Open one to use it at full size, then press 0 to 4 to switch between them in place.</p></header>
${pairings.map((p, i) => `<section>
  <div class="about"><h2 data-h>${i}. ${p.name}</h2><div><p class="fonts">${p.fonts}</p><p>${p.idea}</p><p>${p.gives}</p></div></div>
  <div class="views">${[['Landing page', home], ['Docs', docs]].map(([label, href]) => `<div><div class="frame"><iframe loading="lazy" tabindex="-1" inert title="${p.name}, ${label}" src="${href}?type=${p.id}&bare"></iframe></div><a href="${href}?type=${p.id}">Open the ${label.toLowerCase()} in ${p.name}</a></div>`).join('')}</div>
</section>`).join('')}
<script>
  const ids = ${JSON.stringify(pairings.map((p) => p.id))};
  const probe = document.documentElement;
  document.querySelectorAll('section').forEach((s, i) => {
    probe.dataset.pair = ids[i];
    const css = getComputedStyle(probe);
    for (const v of ['--display', '--body', '--h2']) s.style.setProperty(v, css.getPropertyValue(v));
    delete probe.dataset.pair;
    if (ids[i] === 'now') { s.style.setProperty('--display', '"National Park"'); s.style.setProperty('--body', '"Literata"'); s.style.setProperty('--h2', '0.72'); }
  });
  const fit = () => document.querySelectorAll('.frame').forEach((f) => { f.firstElementChild.style.transform = 'scale(' + f.clientWidth / 1440 + ')'; });
  addEventListener('resize', fit); fit();
</script></body></html>`;
