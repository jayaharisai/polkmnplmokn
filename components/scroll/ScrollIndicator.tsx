"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion, uiScale } from "@/lib/env";
import { onResize, onScroll as onPageScroll } from "@/lib/scroll";
import "./scroll.css";

/** A small pixel-style scroll track at the right edge. It pops in while the page scrolls, shows where you are, and fades out when you stop. */
export default function ScrollIndicator() {
  const root = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    const th = thumb.current;
    if (!el || !th) return;
    const reduce = prefersReducedMotion();
    let hideTimer = 0;
    let raf = 0;
    let lastY = window.scrollY;
    let cur = 0; // eased thumb position, 0..1

    const metrics = () => {
      const de = document.documentElement;
      const total = de.scrollHeight;
      const view = window.innerHeight;
      const max = Math.max(0, total - view);
      return { total, view, max };
    };

    const update = () => {
      const { total, view, max } = metrics();
      if (max < 4) {
        el.classList.remove("on");
        return;
      }
      const trackH = el.clientHeight;
      const h = Math.max(Math.round(28 * uiScale()), Math.round((view / total) * trackH));
      const p = window.scrollY / max;
      cur += (p - cur) * (reduce ? 1 : 0.25);
      const y = Math.round(cur * (trackH - h));
      th.style.height = `${h}px`;
      th.style.transform = `translate3d(0, ${y}px, 0)`;
      if (Math.abs(p - cur) > 0.0005) raf = requestAnimationFrame(update);
      else raf = 0;
    };

    const onScroll = (y = window.scrollY) => {
      const dir = y >= lastY ? "down" : "up";
      lastY = y;
      el.dataset.dir = dir;
      el.classList.add("on");
      if (!raf) raf = requestAnimationFrame(update);
      window.clearTimeout(hideTimer);
      hideTimer = window.setTimeout(() => el.classList.remove("on"), 900);
    };

    const offScroll = onPageScroll((y) => {
      if (y !== lastY) onScroll(y);
    });
    const offResize = onResize(() => onScroll());
    return () => {
      offScroll();
      offResize();
      window.clearTimeout(hideTimer);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={root} className="scroll-ind" aria-hidden>
      <div ref={thumb} className="scroll-thumb" />
    </div>
  );
}
