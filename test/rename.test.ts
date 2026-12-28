import { afterEach, describe, expect, it, vi } from 'vitest';
import { defineElement } from '../src';
import { resetAnnouncer } from '../src/announcer';
import * as react from '../src/react';
import * as vue from '../src/vue';

// The library was renamed from thinking-loaders to Mulling at 1.0, then to PleasantHint at 1.2. Both sets of old names keep
// working until 2.0.

defineElement();

afterEach(() => {
  resetAnnouncer();
  document.body.innerHTML = '';
});

describe('renamed to PleasantHint', () => {
  it('registers <pleasant-hint>', () => {
    const el = document.body.appendChild(document.createElement('pleasant-hint'));
    el.setAttribute('state', 'searching');
    expect(el.shadowRoot!.querySelector('.pleasanthint-host')!.getAttribute('aria-label')).toBe('Searching');
  });

  it.each(['mulling-status', 'thinking-loader'])('still renders the old <%s> tag, and warns once that it was renamed', (tag) => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    for (let i = 0; i < 2; i++) {
      const el = document.body.appendChild(document.createElement(tag));
      el.setAttribute('state', 'writing');
      expect(el.shadowRoot!.querySelector('.pleasanthint-host')!.getAttribute('aria-label')).toBe('Writing');
    }
    const renameWarnings = warn.mock.calls.filter((c) => String(c[0]).includes(`<${tag}> has been renamed <pleasant-hint>`));
    expect(renameWarnings).toHaveLength(1);
    warn.mockRestore();
  });

  it('keeps Mulling and ThinkingLoader as aliases of the React and Vue components', () => {
    for (const { PleasantHint, Mulling, ThinkingLoader } of [react, vue]) {
      expect(Mulling).toBe(PleasantHint);
      expect(ThinkingLoader).toBe(PleasantHint);
    }
  });

  it('the announcer still answers to the selector Mulling documented', () => {
    vi.useFakeTimers();
    const el = document.body.appendChild(document.createElement('pleasant-hint'));
    el.setAttribute('state', 'thinking');
    const region = document.querySelector('[data-pleasanthint-announcer]');
    expect(region).not.toBeNull();
    expect(document.querySelector('[data-mulling-announcer]')).toBe(region);
    vi.useRealTimers();
  });
});
