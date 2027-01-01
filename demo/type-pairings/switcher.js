// Added to every page the preview serves. Switches the fonts in place, and keeps the choice when you follow a link.
(() => {
  const { pairings, home, docs } = window.__pairs;
  const root = document.documentElement;
  const params = new URLSearchParams(location.search);
  const framed = params.has('bare');
  const keep = (href) => {
    const url = new URL(href, location.href);
    url.searchParams.set('type', root.dataset.pair);
    if (framed) url.searchParams.set('bare', '');
    return url.href;
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('a[href]');
    if (!a || a.target || a.hasAttribute('data-plain') || a.getAttribute('href').startsWith('#') || a.origin !== location.origin) return;
    a.href = keep(a.href);
  }, true);
  if (framed) return;

  root.dataset.pairBar = '';
  const bar = document.createElement('div');
  bar.id = 'pair-bar';
  bar.setAttribute('role', 'group');
  bar.setAttribute('aria-label', 'Type pairing');
  bar.innerHTML = `<a href="/" data-plain>All pairings</a><div>${pairings
    .map((p, i) => `<button type="button" data-id="${p.id}">${i}. ${p.name}</button>`)
    .join('')}</div><div><a href="${home}">Landing page</a><a href="${docs}">Docs</a></div><output></output>`;
  document.body.append(bar);
  new ResizeObserver(() => root.style.setProperty('--bar', `${bar.offsetHeight}px`)).observe(bar);
  const show = async (id) => {
    root.dataset.pair = id;
    for (const b of bar.querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.dataset.id === id));
    bar.querySelector('output').textContent = pairings.find((p) => p.id === id).fonts;
    history.replaceState(history.state, '', keep(location.href));
    await document.fonts.ready;
    window.dispatchEvent(new Event('resize')); // the robot is drawn around the chat, so it's measured again
  };
  bar.addEventListener('click', (e) => e.target.dataset.id && show(e.target.dataset.id));
  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.target.closest('input, select, textarea, dialog')) return;
    const p = /^\d$/.test(e.key) && pairings[+e.key];
    if (p) show(p.id);
  });
  show(root.dataset.pair);
})();
