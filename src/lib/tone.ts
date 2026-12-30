import type { CSSProperties } from "react";

const TEAL = "#20abcb";
const ORANGE = "#ff7f23";
const RED = "#ff5c36";
const PINK = "#ff1684";

const NIGHT_BY_HUE: [upTo: number, background: string][] = [
  [35, RED],
  [75, ORANGE],
  [170, `linear-gradient(${TEAL}, ${ORANGE})`],
  [230, TEAL],
  [290, `linear-gradient(${ORANGE}, ${PINK})`],
  [345, PINK],
  [360, RED],
];

function hueOf(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const max = Math.max(r, g, b);
  const range = max - Math.min(r, g, b);
  if (!range) return 0;
  const sector = max === r ? (g - b) / range : max === g ? 2 + (b - r) / range : 4 + (r - g) / range;
  return (sector * 60 + 360) % 360;
}

/** The dark theme's counterpart of a pastel picked in the CMS. Anything but #rrggbb is used as is. */
function nightTone(color: string) {
  if (!/^#[\da-f]{6}$/i.test(color)) return color;
  const hue = hueOf(color);
  return NIGHT_BY_HUE.find(([upTo]) => hue <= upTo)![1];
}

/** Inline variables for an element with the global `tone` class. */
export const toneVars = (color: string) =>
  ({ "--tone": color, "--tone-night": nightTone(color) }) as CSSProperties;
