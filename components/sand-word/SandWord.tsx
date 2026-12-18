"use client";

import { useEffect, useRef } from "react";
import { onReady } from "@/components/loader/ready";
import { createField, draw, DURATION, sampleText, type Field } from "./particles";
import { fitCanvas, prefersReducedMotion } from "@/lib/env";
import { wordStore } from "./store";
import "./sand-word.css";

/**
 * A word made of neon-purple sand. The span keeps the word's place in the text (invisible, but still readable by screen readers);
 * the canvas covers the whole nearest positioned parent, so grains can arrive from the edges of the screen.
 */
export default function SandWord({ children }: { children: string }) {
  const word = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wEl = word.current;
    const cEl = canvas.current;
    const ctx = cEl?.getContext("2d", { alpha: true }) // never "desynchronized": some Android GPUs paint such a canvas opaque black;
    if (!wEl || !cEl || !ctx) return;

    const reduced = prefersReducedMotion();
    let field: Field | null = null;
    let raf = 0;
    let t0 = 0;
    let running = false;
    let finished = false;
    let alive = true;

    const build = () => {
      const cr = cEl.getBoundingClientRect();
      const wr = wEl.getBoundingClientRect();
      fitCanvas(cEl, ctx, cr.width, cr.height);
      const points = sampleText(children, getComputedStyle(wEl), wr.width, wr.height);
      field = createField(points, cr.width, cr.height, { x: wr.left - cr.left, y: wr.top - cr.top, w: wr.width, h: wr.height });
      wordStore.field = field;
      wordStore.canvas = cEl;
      if (finished || reduced) {
        draw(ctx, field, Infinity);
        wordStore.ready = true;
      }
    };

    const tick = (now: number) => {
      if (!field) return;
      const t = now - t0;
      if (t >= DURATION) {
        finished = true;
        running = false;
        wordStore.ready = true;
        draw(ctx, field, Infinity); // the last frame is exact, then the loop stops: a finished word costs nothing
        return;
      }
      draw(ctx, field, t);
      raf = requestAnimationFrame(tick);
    };

    const start = () => {
      if (!alive || reduced || running || finished) return;
      running = true;
      t0 = performance.now();
      raf = requestAnimationFrame(tick);
    };

    let offReady = () => {};
    // rebuilding re-reads the word's pixels, so wait for a resize to settle
    let resizeTimer = 0;
    const ro = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => field && build(), 150);
    });

    (async () => {
      const cs = getComputedStyle(wEl);
      // the grains are cut from the real glyphs, so wait for the font
      await Promise.race([
        document.fonts.load(`${cs.fontStyle} ${cs.fontWeight} 100px ${cs.fontFamily}`, children),
        new Promise((r) => setTimeout(r, 1500)),
      ]).catch(() => {});
      if (!alive) return;
      build();
      ro.observe(cEl);
      offReady = onReady(start);
    })();

    return () => {
      alive = false;
      wordStore.field = null;
      wordStore.canvas = null;
      wordStore.ready = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.clearTimeout(resizeTimer);
      offReady();
    };
  }, [children]);

  return (
    <>
      <span ref={word} className="sand-word">
        {children}
      </span>
      <canvas ref={canvas} className="sand-canvas" aria-hidden="true" />
    </>
  );
}
