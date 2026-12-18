"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Eases wheel and keyboard scrolling and in-page links. Touch keeps the phone's own, already smooth, scrolling. */
export default function SmoothScroll() {
  const path = usePathname();
  useEffect(() => {
    // every visit starts at the top: stop the browser restoring the old scroll position on reload
    history.scrollRestoration = "manual";
    if (!location.hash) window.scrollTo(0, 0);
    const top = () => window.scrollTo(0, 0);
    window.addEventListener("pagehide", top);
    return () => window.removeEventListener("pagehide", top);
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (path.startsWith("/posts") || path.startsWith("/notes") || path.startsWith("/ideas")) return; // long reading pages scroll best with the browser's own scrolling
    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, anchors: true, autoRaf: true });
    return () => lenis.destroy();
  }, [path]);
  return null;
}
