import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import { allLoaders, coreCss, mount, use } from '../src';
import { resetAnnouncer } from '../src/announcer';
import { endMarks } from '../src/states';
import { resetStyles } from '../src/styles';

// The "tl" and "mulling" prefixes came from the library's earlier names. The public names are now --pleasanthint-* and
// the pleasanthint-animate class; the old public names keep working until 2.0.

const OLD = /\b(tl|mulling)-/;

let warn: MockInstance<typeof console.warn>;
const box = () => document.body.appendChild(document.createElement('div'));
beforeEach(() => {
  resetStyles();
  warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => {
  warn.mockRestore();
  resetAnnouncer();
  document.body.innerHTML = '';
});

describe('no old names in what PleasantHint renders', () => {
  it('built-in loaders and endings use no old names', () => {
    for (const def of allLoaders) {
      if (def.tech !== 'css') continue;
      expect(def.html, def.type).not.toMatch(OLD);
      // The only old names allowed: fallbacks to the old public names, so pages that set them keep working.
      expect(def.css.replace(/var\(--(tl|mulling)-(eye|done|error),/g, ''), def.type).not.toMatch(OLD);
    }
    for (const mark of Object.values(endMarks)) expect(mark).not.toMatch(OLD);
  });

  it('a mounted loader has no old classes', () => {
    const el = box();
    mount(el, { type: 'orbit', state: 'thinking' });
    const classes = [...el.querySelectorAll('*')].flatMap((n) => [...n.classList]);
    expect(classes.length).toBeGreaterThan(0);
    expect(classes.filter((c) => OLD.test(c))).toEqual([]);
  });
});

describe('public names', () => {
  it('endings and eyes read --pleasanthint-* first, then --mulling-*, then --tl-*', () => {
    expect(coreCss).toMatch(/var\(--pleasanthint-done,var\(--mulling-done,var\(--tl-done,/);
    expect(coreCss).toMatch(/var\(--pleasanthint-error,var\(--mulling-error,var\(--tl-error,/);
    const blink = allLoaders.find((l) => l.type === 'blink');
    expect(blink?.tech === 'css' && blink.css).toMatch(/var\(--pleasanthint-eye,var\(--mulling-eye,var\(--tl-eye,/);
  });

  it('a CSS loader gets --pleasanthint-duration, and the old names for loaders written before the renames', () => {
    const el = box();
    mount(el, { type: 'breath', speed: 2 });
    const wrap = el.querySelector<HTMLElement>('[style*="duration"]');
    expect(wrap?.style.getPropertyValue('--pleasanthint-duration')).toMatch(/s$/);
    for (const old of ['--mulling-duration', '--tl-dur'])
      expect(wrap?.style.getPropertyValue(old)).toBe(wrap?.style.getPropertyValue('--pleasanthint-duration'));
  });

  it('reduced motion applies to pleasanthint-animate, and to the old classes', () => {
    expect(coreCss).toMatch(/\.pleasanthint-animate/);
    expect(coreCss).toMatch(/\.mulling-animate\b/);
    expect(coreCss).toMatch(/\.tl-a\b/);
  });
});

describe('custom loaders written with the old names', () => {
  const old = { type: 'oldstyle', name: 'Old', tech: 'css' as const, description: '', reducedMotion: '', base: 1 };

  it('warn once, naming the new names', () => {
    use({ ...old, type: 'oldstyle3', html: '<i class="mulling-animate"></i>', css: 'i{background:var(--mulling-color)}' });
    use({ ...old, html: '<i class="tl-a"></i>', css: 'i{background:var(--tl-c)}' });
    use({ ...old, type: 'oldstyle2', html: '<i class="tl-a"></i>', css: 'i{background:var(--tl-c)}' });
    const msgs = warn.mock.calls.map((c) => String(c[0])).filter((m) => m.includes('pleasanthint-animate'));
    expect(msgs.length).toBe(1);
    expect(msgs[0]).toMatch(/--pleasanthint-color/);
    expect(msgs[0]).toMatch(/2\.0/);
  });

  it('a loader using the new names does not warn', () => {
    use({ ...old, type: 'newstyle', html: '<i class="pleasanthint-animate"></i>', css: 'i{background:var(--pleasanthint-color)}' });
    expect(warn).not.toHaveBeenCalled();
  });
});
