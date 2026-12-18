"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/env";
import "./cursor.css";
import {
  FILL_PATH,
  HAND_FILL_PATH,
  HAND_HEIGHT,
  HAND_HOT_X,
  HAND_OUTLINE_PATH,
  HAND_SILHOUETTE_PATH,
  HAND_WIDTH,
  HEIGHT,
  OUTLINE_PATH,
  PIXEL,
  SILHOUETTE_PATH,
  WIDTH,
} from "./pixels";

const rem = (px: number) => `${px / 16}rem`; // cursor grows with the page on 1440p / 4K screens
const SHADOW = rem(2 * PIXEL); // the solid shadow sits this far down and right, always
const INTERACTIVE =
  "a, button, [role='button'], summary, label, input, select, textarea, .learn .card, .work .tile, [data-hand]";
const TAU = 38; // ms: how soft the glide is. small enough that it never feels behind the hand

export default function Cursor() {
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = layer.current;
    if (!el) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const root = document.documentElement;
    root.classList.add("custom-cursor");
    let visible = false;
    let tx = 0; // where the pointer is
    let ty = 0;
    let x = 0; // where the arrow is, gliding toward it
    let y = 0;
    let primed = false;
    let isHand = false;
    let raf = 0;
    let last = 0;
    const reduce = prefersReducedMotion();
    const dpr = window.devicePixelRatio || 1;

    const place = () => {
      // whole device pixels, so the pixel art stays crisp while it moves
      el.style.transform = `translate3d(${Math.round(x * dpr) / dpr}px, ${Math.round(y * dpr) / dpr}px, 0)`;
    };
    const step = (now: number) => {
      const k = 1 - Math.exp(-Math.min(now - last, 50) / TAU); // same glide at 60, 120 or 144 Hz
      last = now;
      x += (tx - x) * k;
      y += (ty - y) * k;
      if (Math.abs(tx - x) < 0.05 && Math.abs(ty - y) < 0.05) {
        x = tx;
        y = ty;
        raf = 0; // arrived: the loop stops until the next move
      } else raf = requestAnimationFrame(step);
      place();
    };

    const show = (v: boolean) => {
      if (visible === v) return;
      visible = v;
      root.classList.toggle("cursor-visible", v);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      tx = e.clientX;
      ty = e.clientY;
      const hand = !!(e.target as Element | null)?.closest?.(INTERACTIVE);
      if (hand !== isHand) {
        isHand = hand;
        el.classList.toggle("is-hand", hand);
      }
      if (!primed || reduce) {
        x = tx; // the first appearance lands on the pointer instead of flying in from a corner
        y = ty;
        primed = true;
        place();
      } else if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(step);
      }
      show(true);
    };
    const onLeave = () => show(false);

    const opts = { passive: true } as const;
    window.addEventListener("pointermove", onMove, opts);
    document.documentElement.addEventListener("pointerleave", onLeave, opts);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
      root.classList.remove("custom-cursor", "cursor-visible");
    };
  }, []);

  const size = { width: rem(WIDTH * PIXEL), height: rem(HEIGHT * PIXEL) };
  const view = `0 0 ${WIDTH} ${HEIGHT}`;
  const handSize = { width: rem(HAND_WIDTH * PIXEL), height: rem(HAND_HEIGHT * PIXEL) };
  const handView = `0 0 ${HAND_WIDTH} ${HAND_HEIGHT}`;

  return (
    <div ref={layer} className="cursor-layer" aria-hidden>
      <div className="cursor-arrow">
        <svg
          viewBox={view}
          shapeRendering="crispEdges"
          style={{ ...size, position: "absolute", left: SHADOW, top: SHADOW }}
        >
          <path d={SILHOUETTE_PATH} fill="#000" />
        </svg>
        <svg
          viewBox={view}
          shapeRendering="crispEdges"
          style={{ ...size, position: "relative" }}
        >
          <path d={FILL_PATH} fill="#fff" />
          <path d={OUTLINE_PATH} fill="#000" />
        </svg>
      </div>
      <div className="cursor-hand" style={{ left: rem(-HAND_HOT_X * PIXEL) }}>
        <svg
          viewBox={handView}
          shapeRendering="crispEdges"
          style={{ ...handSize, position: "absolute", left: SHADOW, top: SHADOW }}
        >
          <path d={HAND_SILHOUETTE_PATH} fill="#000" />
        </svg>
        <svg
          viewBox={handView}
          shapeRendering="crispEdges"
          style={{ ...handSize, position: "relative" }}
        >
          <path d={HAND_FILL_PATH} fill="#fff" />
          <path d={HAND_OUTLINE_PATH} fill="#000" />
        </svg>
      </div>
    </div>
  );
}
