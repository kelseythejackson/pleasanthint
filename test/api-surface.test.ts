import { describe, expect, it } from 'vitest';

/**
 * The public API of every entry point, frozen at 1.0.
 *
 * If this test fails, an export was added, removed or renamed. Under semver:
 * - removing or renaming an export is a breaking change, and needs a major version;
 * - adding one is fine in a minor version: add it to the list below in the same pull request.
 */
const API: Record<string, string[]> = {
  pleasanthint: [
    'allLoaders',
    'blink',
    'breath',
    'coil',
    'coreCss',
    'cssFor',
    'defaultStateLabels',
    'defaultStateLoaders',
    'defineElement',
    'ember',
    'getLoader',
    'getStats',
    'hum',
    'loaderStates',
    'mount',
    'murmur',
    'orbit',
    'pond',
    'registeredLoaders',
    'scribble',
    'skim',
    'stateLoaders',
    'styles',
    'sweep',
    'tide',
    'use',
  ],
  'pleasanthint/core': [
    'coreCss',
    'cssFor',
    'defaultStateLabels',
    'defaultStateLoaders',
    'defineElement',
    'getLoader',
    'getStats',
    'loaderStates',
    'mount',
    'registeredLoaders',
    'use',
  ],
  'pleasanthint/loaders': [
    'allLoaders',
    'blink',
    'breath',
    'coil',
    'ember',
    'hum',
    'murmur',
    'orbit',
    'pond',
    'scribble',
    'skim',
    'stateLoaders',
    'sweep',
    'tide',
  ],
  'pleasanthint/react': ['Mulling', 'PleasantHint', 'ThinkingLoader'],
  'pleasanthint/react/core': ['Mulling', 'PleasantHint', 'ThinkingLoader'],
  'pleasanthint/vue': ['Mulling', 'PleasantHint', 'ThinkingLoader'],
  'pleasanthint/vue/core': ['Mulling', 'PleasantHint', 'ThinkingLoader'],
};

const sources: Record<string, () => Promise<Record<string, unknown>>> = {
  pleasanthint: () => import('../src/index'),
  'pleasanthint/core': () => import('../src/core'),
  'pleasanthint/loaders': () => import('../src/loaders/index'),
  'pleasanthint/react': () => import('../src/react/index'),
  'pleasanthint/react/core': () => import('../src/react/core'),
  'pleasanthint/vue': () => import('../src/vue/index'),
  'pleasanthint/vue/core': () => import('../src/vue/core'),
};

describe('public API (frozen at 1.0)', () => {
  for (const [entry, expected] of Object.entries(API)) {
    it(`${entry} exports exactly what 1.0 promises`, async () => {
      const mod = await sources[entry]();
      expect(Object.keys(mod).sort()).toEqual([...expected].sort());
    });
  }

  it('every entry point in package.json is covered here', async () => {
    const pkg = (await import('../package.json')).default as { exports: Record<string, unknown> };
    const entries = Object.keys(pkg.exports)
      .filter((k) => k !== './package.json' && k !== './jsx') // jsx is types only
      .map((k) => (k === '.' ? 'pleasanthint' : `pleasanthint/${k.slice(2)}`));
    expect(entries.sort()).toEqual(Object.keys(API).sort());
  });

  it('mount() options are the 1.0 set', async () => {
    const { OPTION_KEYS } = await import('../src/wrapper-shared');
    expect([...OPTION_KEYS].sort()).toEqual(
      [
        'announce',
        'color',
        'label',
        'labels',
        'maxFps',
        'nonce',
        'paused',
        'reducedMotion',
        'size',
        'speed',
        'state',
        'states',
        'time',
        'type',
      ].sort(),
    );
  });
});
