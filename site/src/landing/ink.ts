// The drawings' four colors, as CSS variables: landing.css sets them for the landing page, and theme.css for the docs,
// where they change with the light and dark themes.
export const INK = 'var(--ink)';
export const TINT = 'var(--tint)';
export const PALE = 'var(--pale)';
export const PAPER = 'var(--paper)';
// The robot's eyes are paper with ink pupils, unless the page says otherwise. The landing page does at night, when ink is
// light and paper is dark, so they don't turn into negatives.
export const EYE = 'var(--eye, var(--paper))';
export const PUPIL = 'var(--pupil, var(--ink))';
