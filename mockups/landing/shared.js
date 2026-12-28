// Shared by the three mockups: registers the loader, copy buttons, the pause control and arrow-key radio groups.
QuietCue.defineElement();
window.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

for (const b of document.querySelectorAll('[data-copy]')) {
  const word = b.querySelector('.word') ?? b;
  let busy = false;
  b.addEventListener('click', async () => {
    if (busy) return;
    busy = true;
    const was = word.textContent;
    const from = document.querySelector(b.dataset.copy);
    try {
      await navigator.clipboard.writeText(from ? from.textContent.trim() : b.dataset.copy);
      word.textContent = 'Copied';
    } catch {
      word.textContent = 'Select the text to copy it';
    }
    setTimeout(() => { busy = false; if (/^(Copied|Select)/.test(word.textContent)) word.textContent = was; }, 1600);
  });
}

// Pause motion: WCAG 2.2.2 asks for a way to stop anything that moves for more than 5 seconds.
const pause = document.querySelector('[data-pause]');
pause?.addEventListener('click', () => {
  const on = !document.documentElement.classList.contains('paused');
  document.documentElement.classList.toggle('paused', on);
  pause.textContent = on ? 'Resume motion' : 'Pause motion';
  for (const q of document.querySelectorAll('quiet-cue')) q.toggleAttribute('paused', on);
  dispatchEvent(new CustomEvent('pausechange', { detail: on }));
});

// A radio group of buttons: one tab stop, arrow keys move the choice.
window.radios = (group, pick) => {
  const all = [...group.querySelectorAll('[role=radio]')];
  const set = (b, focus) => {
    for (const x of all) {
      x.setAttribute('aria-checked', x === b);
      x.tabIndex = x === b ? 0 : -1;
    }
    if (focus) b.focus();
    pick(b);
  };
  for (const [i, b] of all.entries()) {
    b.addEventListener('click', () => set(b));
    b.addEventListener('keydown', (e) => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      set(all[(i + step + all.length) % all.length], true);
    });
  }
  return set;
};
