import type { TargetedEvent } from "preact";

// Clicking an already keyboard-focused SVG can leave :focus-visible set.
// Keep focus and pointer capture intact. Only change how the focus ring is painted.
function keyboard(event: TargetedEvent<Element>) {
  event.currentTarget.removeAttribute("data-pointer-focus");
}
export const plotFocus = {
  onPointerDownCapture(event: TargetedEvent<Element>) {
    const plot = event.currentTarget;
    if (plot.matches(":focus-visible") || plot.querySelector(":focus-visible")) plot.setAttribute("data-pointer-focus", "");
  },
  onKeyDownCapture: keyboard,
  onBlurCapture: keyboard,
};
export const plotOutline = "select-none not-focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-ring data-pointer-focus:outline-none!";
