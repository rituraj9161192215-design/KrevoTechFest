/** Small typed DOM helpers shared by every module. */

/** `document.querySelector` that returns a typed element or null. */
export function $<T extends Element = HTMLElement>(
  selector: string,
  root: ParentNode = document,
): T | null {
  return root.querySelector<T>(selector);
}

/** `document.querySelectorAll` as a real array. */
export function $$<T extends Element = HTMLElement>(
  selector: string,
  root: ParentNode = document,
): T[] {
  return Array.from(root.querySelectorAll<T>(selector));
}

/** True when the user asked their OS/browser to reduce motion. */
export function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** True only for devices with a precise pointer (mouse/trackpad), not touch. */
export function hasFinePointer(): boolean {
  return window.matchMedia("(pointer: fine)").matches;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function lerp(from: number, to: number, alpha: number): number {
  return from + (to - from) * alpha;
}

/**
 * Escape a string before interpolating it into innerHTML.
 * All content in this project is static/authored, but escaping keeps the
 * render helpers safe if the data is ever edited to include user input.
 */
export function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
