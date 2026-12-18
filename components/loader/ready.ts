// the loader tells the rest of the page when the intro is over, so every section can start together

const EVENT = "app:ready";
const CLASS = "is-ready";

export function markReady() {
  document.documentElement.classList.add(CLASS);
  window.dispatchEvent(new Event(EVENT));
}

/** runs `cb` once the loader has finished (immediately if it already has); returns a cleanup */
export function onReady(cb: () => void) {
  if (document.documentElement.classList.contains(CLASS)) {
    cb();
    return () => {};
  }
  window.addEventListener(EVENT, cb, { once: true });
  return () => window.removeEventListener(EVENT, cb);
}
