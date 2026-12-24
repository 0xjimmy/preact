// Use the actual mark colour so custom palettes and dark mode can change without redrawing the plot.
export function labelInk(fill: string) {
  return `oklch(from ${fill} clamp(0, (0.58 - l) * 1000, 1) 0 0)`;
}
