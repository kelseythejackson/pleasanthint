// The first figure's robot. It stands behind its screen, looks over the top and grips the sides. It's drawn around the
// example chat, so it fits at any size. Returns SVG markup; every part shares one outline weight and the same few colors.
import { drawEyes, type Gaze } from './eyes.ts';
import { INK, PALE, PAPER, TINT } from './ink.ts';

const rect = (x: number, y: number, w: number, h: number, r: number, fill = PAPER) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const circle = (x: number, y: number, r: number, fill = PAPER) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const path = (d: string, fill = 'none', more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;

const aerial = (x: number, y: number, k: number) =>
  `<g transform="translate(${x} ${y}) scale(${k})">${rect(-3, -44, 6, 44, 0)}${path('M-24 0Q-22 -13 0 -13T24 0Z', TINT)}${circle(0, -56, 14, TINT)}${path('M-6 -59q2-5 6-6', 'none', `stroke="${PAPER}" stroke-width="3"`)}</g>`;

/** A ribbed hose for an arm: an outline, a fill, then rings across it. */
const hose = (d: string, w: number) =>
  `<g fill="none" stroke-linecap="butt"><path d="${d}" stroke-width="${w + 3.6}"/><path d="${d}" stroke="${TINT}" stroke-width="${w}"/><path d="${d}" stroke-width="${w}" stroke-dasharray="1.8 9"/></g>`;

export interface Fit {
  /** The chat and its buttons, in the figure's own pixels. */
  left: number;
  right: number;
  top: number;
  bottom: number;
  /** Where the chat ends and the buttons begin. */
  chatBottom: number;
  /** The figure's height: the arms run off its lower edge. */
  height: number;
  big: boolean;
}

export function robot(pose: Gaze['pose'], { left, right, top, bottom, chatBottom, height, big }: Fit): string {
  const k = big ? 1 : 0.72;
  const pad = big ? 20 : 14;
  const x = left - pad;
  const y = top - pad;
  const w = right - left + 2 * pad;
  const h = bottom - top + 2 * pad;
  const mid = (left + right) / 2;
  const headW = 150 * k; // half the head's width
  const headTop = y - 88 * k;
  const corner = big ? 42 : 32;
  // The hands stay beside the chat, on the frame, clear of the buttons.
  const handY = Math.min(y + h * 0.5, chatBottom - (big ? 42 : 32));

  const hand = (side: number, at: number) =>
    `<g transform="translate(${at} ${handY}) scale(${side * k} ${k})">${[0, 1, 2].map((i) => rect(-13, -36 + i * 25, 40, 23, 11.5)).join('')}</g>`;
  const arm = (side: number, at: number) => {
    const out = at + side * ((big ? 74 : 16) + 22);
    return hose(
      `M${at + side * (big ? 26 : 2)} ${height + 24}C${out} ${height - 60} ${out} ${handY + 10} ${at - side * 12} ${handY + 2}`,
      big ? 24 : 13,
    );
  };
  const ear = (at: number) => rect(at, y - 60 * k, 19 * k, 54 * k, 6, TINT);

  return `<g stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">${[
    arm(-1, x),
    arm(1, x + w),
    aerial(mid, headTop + 1, k * 0.72),
    ear(mid - headW - 17 * k),
    ear(mid + headW - 2 * k),
    rect(mid - headW, headTop, headW * 2, 150 * k, 44 * k),
    rect(mid - headW + 20 * k, headTop + 17 * k, headW * 2 - 40 * k, 112 * k, 30 * k, PALE),
    drawEyes(pose, mid, headTop + 51 * k, 52 * k, 23 * k),
    rect(x, y + 6, w, h, corner, TINT),
    rect(x, y, w, h, corner),
    hand(-1, x),
    hand(1, x + w),
  ].join('')}</g>`;
}
