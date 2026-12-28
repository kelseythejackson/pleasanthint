// Shared by the four illustrated robot pages: the lists, the button groups and the lines of code they write.
window.STATES = ['thinking', 'searching', 'writing', 'done', 'error'];
window.TYPES = ['breath', 'orbit', 'ember', 'murmur', 'skim', 'sweep', 'tide', 'scribble', 'coil', 'blink', 'pond', 'hum'];
window.cap = (s) => s[0].toUpperCase() + s.slice(1);
// Fills `el` with one radio button per value and returns a function that chooses one.
window.keyset = (el, list, first, pick, inner = cap) => {
  el.setAttribute('role', 'radiogroup');
  el.innerHTML = list.map((v) => `<button role="radio" aria-checked="${v === first}" tabindex="${v === first ? 0 : -1}" data-v="${v}">${inner(v)}</button>`).join('');
  const set = radios(el, (b) => pick(b.dataset.v));
  return (v) => set(el.querySelector(`[data-v=${v}]`));
};
window.tag = (k, v) => `<quiet-cue ${k}="${v}"></quiet-cue>`;
// Runs `step(dt, t)` every frame while `el` is on screen and motion isn't paused.
window.run = (el, step) => {
  let on = true, last = 0, t = 0;
  new IntersectionObserver(([e]) => (on = e.isIntersecting)).observe(el);
  const f = (ms) => {
    const dt = Math.min((ms - last) / 1000, .05); last = ms;
    if (on && !document.documentElement.classList.contains('paused')) step(dt, (t += dt));
    requestAnimationFrame(f);
  };
  if (!calm) requestAnimationFrame(f);
};
