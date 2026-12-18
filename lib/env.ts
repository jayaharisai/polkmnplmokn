/** browser-only helpers: call from effects, never during render */

export const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * How much bigger than the 1440×900 design the page is drawn. It mirrors the root font size
 * (see globals.css), so canvas effects grow together with the CSS on 1080p, 1440p and 4K screens.
 */
export const uiScale = () => parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 || 1;

/**
 * Multiplier for the size of one grain: 1 on desktop, down to 0.5 on a phone, following the screen width.
 * `stride` (every nth grain drawn) only makes the survivors a little bigger, so thinning never looks chunky.
 */
export function grainScale(stride = 1) {
  const fit = Math.min(1, Math.max(0.5, Math.min(window.innerWidth, window.innerHeight * 1.6) / 900));
  return fit * Math.pow(stride, 0.3);
}

/** 1 on a normal desktop, less on phones, tablets and low-power machines: multiply particle counts by it */
export function quality() {
  const area = (window.innerWidth * window.innerHeight) / (1440 * 900);
  const cores = navigator.hardwareConcurrency || 8;
  const base = Math.min(1, Math.max(0.35, area * 1.6));
  return cores <= 4 ? base * 0.7 : base;
}

/** sets the canvas bitmap to `w`×`h` CSS pixels at the screen's density (capped at `cap`, 2 by default) and returns the density used */
export function fitCanvas(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D, w: number, h: number, cap = 2) {
  // phones have 3x screens: 1.5x is plenty for grains a few pixels wide and costs 44% less fill-rate
  const dpr = Math.min(window.devicePixelRatio || 1, window.matchMedia("(pointer: coarse)").matches ? Math.min(cap, 1.5) : cap);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return dpr;
}

/** calls `cb(true/false)` whenever `el` enters or leaves the screen (and `false` while the tab is hidden) */
export function watchOnScreen(el: Element, cb: (on: boolean) => void, margin = "0px") {
  let seen = false;
  const emit = () => cb(seen && !document.hidden);
  const io = new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    emit();
  }, { rootMargin: margin });
  io.observe(el);
  document.addEventListener("visibilitychange", emit);
  return () => {
    io.disconnect();
    document.removeEventListener("visibilitychange", emit);
  };
}
