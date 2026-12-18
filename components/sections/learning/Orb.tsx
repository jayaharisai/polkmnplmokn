"use client";

import { useEffect, useRef } from "react";
import { fitCanvas, prefersReducedMotion, grainScale, quality, uiScale, watchOnScreen } from "@/lib/env";
import { onResize } from "@/lib/scroll";
import { drawOrb, getOrb, orbRadius, projectOrb } from "./orb-math";

// the planet behind the cards. pinned to the screen while the section scrolls, and only painting while it is on screen.
export default function Orb() {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = wrap.current;
    const cEl = canvas.current;
    const ctx = cEl?.getContext("2d");
    const section = el?.closest("section");
    if (!el || !cEl || !ctx || !section) return;

    const o = getOrb();
    const px = new Float32Array(o.n);
    const py = new Float32Array(o.n);
    const sh = new Float32Array(o.n);
    const reduce = prefersReducedMotion();
    let k = 1;
    let stride = 1; // phones draw every 2nd or 3rd grain, a little larger
    let w = 0;
    let h = 0;
    let raf = 0;

    const size = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      fitCanvas(cEl, ctx, w, h, 1.5);
      k = uiScale();
      stride = Math.max(1, Math.min(3, Math.round(1 / quality())));
      if (reduce) paint();
    };
    const paint = () => {
      ctx.clearRect(0, 0, w, h);
      projectOrb(o, performance.now() / 1000, w / 2, h / 2, orbRadius(w, h), px, py, sh, stride);
      drawOrb(ctx, o, px, py, sh, k * grainScale(stride), stride);
    };
    // the planet turns 5° a second and never moves on screen: 30 repaints a second look identical to 144, at a fifth of the cost
    let lastPaint = 0;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (now - lastPaint < 32) return;
      lastPaint = now;
      if (Number(el.style.opacity) > 0.02) paint(); // the flight canvas paints the planet until it is in place: nothing to draw before that
    };
    const run = (on: boolean) => {
      if (reduce || on === !!raf) return;
      if (on) raf = requestAnimationFrame(tick);
      else {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    size();
    const unwatch = watchOnScreen(section, run);
    const offResize = onResize(size);
    return () => {
      run(false);
      unwatch();
      offResize();
    };
  }, []);

  return (
    <div ref={wrap} className="orb" data-orb aria-hidden="true" suppressHydrationWarning>
      <div className="orb-glow" />
      <canvas ref={canvas} />
    </div>
  );
}
