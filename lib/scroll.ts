/*
 * One scroll listener and one resize listener for the whole page. Every effect that follows the scroll
 * subscribes here, so a scroll event costs one animation frame however many effects there are.
 */

type Fn = (y: number) => void;
const scrollSubs = new Set<Fn>();
const resizeSubs = new Set<() => void>();
let scrollRaf = 0;
let resizeRaf = 0;

const runScroll = () => {
  scrollRaf = 0;
  const y = window.scrollY;
  scrollSubs.forEach((f) => f(y));
};
const runResize = () => {
  resizeRaf = 0;
  resizeSubs.forEach((f) => f());
  runScroll();
};
const onScrollEvent = () => {
  if (!scrollRaf) scrollRaf = requestAnimationFrame(runScroll);
};
const onResizeEvent = () => {
  if (!resizeRaf) resizeRaf = requestAnimationFrame(runResize);
};

/** `fn(scrollY)` once now, then once per frame while the page scrolls or resizes. returns the unsubscribe */
export function onScroll(fn: Fn) {
  if (!scrollSubs.size) window.addEventListener("scroll", onScrollEvent, { passive: true });
  scrollSubs.add(fn);
  fn(window.scrollY);
  return () => {
    scrollSubs.delete(fn);
    if (!scrollSubs.size) window.removeEventListener("scroll", onScrollEvent);
  };
}

/** `fn()` once per frame after the window is resized (measure things here, not on every scroll) */
export function onResize(fn: () => void) {
  if (!resizeSubs.size) window.addEventListener("resize", onResizeEvent);
  resizeSubs.add(fn);
  return () => {
    resizeSubs.delete(fn);
    if (!resizeSubs.size) window.removeEventListener("resize", onResizeEvent);
  };
}

/** the top of `el` in page coordinates (read it on resize, not on scroll) */
export const pageTop = (el: Element) => el.getBoundingClientRect().top + window.scrollY;
