"use client";

import { serif } from "@/app/fonts";
import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/env";
import { markReady } from "./ready";
import "./loader.css";

const DURATION = 1600; // ms for 0 -> 100
const HOLD = 150; // ms to rest on 100
const FADE = 700; // ms, matches loader.css

// slow in, steady middle, slow out: the count never jumps
const ease = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);

export default function Loader() {
  // the only React state: flips once, when the overlay is finished and can leave the tree
  const [gone, setGone] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const digits = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    const num = digits.current?.firstChild as Text | null; // update the text node directly: no layout of new elements
    const fill = bar.current;
    if (!el || !num || !fill) return;

    const reduced = prefersReducedMotion();
    const total = reduced ? 600 : DURATION;
    const root$ = document.documentElement;
    root$.classList.add("is-loading"); // page cannot scroll behind the overlay

    let raf = 0;
    let t0 = 0;
    let last = -1;
    const timers: ReturnType<typeof setTimeout>[] = [];

    const finish = () => {
      root$.classList.remove("is-loading");
      fill.style.willChange = "auto";
      el.classList.add("loader-out");
      markReady(); // the page behind starts its own intro as the overlay fades
      timers.push(setTimeout(() => setGone(true), FADE + 50));
    };

    const tick = (t: number) => {
      if (!t0) t0 = t;
      const p = Math.min(1, (t - t0) / total);
      const v = ease(p) * 100;
      // transform only (compositor), and the number is written only when it actually changes
      fill.style.transform = `scaleX(${v / 100})`;
      const n = Math.round(v);
      if (n !== last) {
        last = n;
        num.data = String(n);
        el.setAttribute("aria-valuenow", String(n));
      }
      if (p < 1) raf = requestAnimationFrame(tick);
      else timers.push(setTimeout(finish, HOLD));
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      root$.classList.remove("is-loading");
    };
  }, []);

  if (gone) return null;

  return (
    <div ref={root} className="loader" role="progressbar" aria-label="Loading" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0}>
      <div className={`loader-box ${serif.className}`}>
        <div className="loader-num">
          <span className="loader-digits" ref={digits}>0</span>
          <span className="loader-pct">%</span>
        </div>
        <div className="loader-line">
          <i ref={bar} />
        </div>
      </div>
    </div>
  );
}
