"use client";

import { useEffect, useRef } from "react";

// a quiet field of specks: some drift slowly outward from the star and fade, the rest hang in the air and twinkle.
// one canvas the size of the screen, pinned while the section scrolls; it only runs while the section is on screen.

const DRIFT = 150; // grains leaving the star
const STILL = 90; // grains hanging in the air
const INK = "20,20,20";
const FIRE = "157,77,255";

type Drift = { x: number; y: number; vx: number; vy: number; age: number; life: number; s: number; fire: boolean };

export default function Specks() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cEl = canvas.current;
    const ctx = cEl?.getContext("2d");
    const section = cEl?.closest("section");
    if (!cEl || !ctx || !section) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let raf = 0;
    let last = 0;
    let onScreen = false;

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      cEl.width = Math.round(w * dpr);
      cEl.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();

    const spawn = (p: Drift, aged: boolean) => {
      const a = Math.random() * Math.PI * 2;
      const v = 14 + Math.random() * 46; // px per second
      p.x = w / 2;
      p.y = h / 2;
      p.vx = Math.cos(a) * v;
      p.vy = Math.sin(a) * v * 0.8;
      p.life = 6 + Math.random() * 8;
      p.age = aged ? Math.random() * p.life : 0;
      p.s = 1.2 + Math.random() * 1.6;
      p.fire = Math.random() < 0.5;
      if (aged) {
        p.x += p.vx * p.age;
        p.y += p.vy * p.age;
      }
    };
    const drift: Drift[] = Array.from({ length: DRIFT }, () => {
      const p = {} as Drift;
      spawn(p, true);
      return p;
    });
    const still = Array.from({ length: STILL }, () => ({
      x: Math.random(),
      y: Math.random(),
      s: 1 + Math.random() * 1.4,
      ph: Math.random() * 6.28,
      sp: 0.4 + Math.random() * 1.2,
      fire: Math.random() < 0.3,
    }));

    const paint = (dt: number, now: number) => {
      ctx.clearRect(0, 0, w, h);
      // as the section leaves, every speck is drawn into the middle and fades: they join the burst that becomes the planet
      const out = reduce ? 0 : Math.min(1, Math.max(0, (h - section.getBoundingClientRect().bottom) / (h * 0.55)));
      const keep = 1 - out;
      for (const q of still) {
        const a = (0.18 + 0.4 * (0.5 + 0.5 * Math.sin(q.ph + (now / 1000) * q.sp))) * keep;
        ctx.fillStyle = `rgba(${q.fire ? FIRE : INK},${a.toFixed(3)})`;
        const qx = q.x * w + (w / 2 - q.x * w) * out * out;
        const qy = q.y * h + (h / 2 - q.y * h) * out * out;
        ctx.fillRect(qx, qy, q.s, q.s);
      }
      for (const p of drift) {
        p.age += dt;
        if (p.age >= p.life) spawn(p, false);
        p.x += p.vx * dt + (w / 2 - p.x) * out * dt * 4;
        p.y += p.vy * dt + (h / 2 - p.y) * out * dt * 4;
        const k = p.age / p.life;
        const a = Math.sin(Math.PI * Math.min(1, k * 1.15)) * 0.85 * keep; // fades in, then away
        ctx.fillStyle = `rgba(${p.fire ? FIRE : INK},${a.toFixed(3)})`;
        ctx.fillRect(p.x, p.y, p.s, p.s);
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      paint(dt, now);
      raf = requestAnimationFrame(tick);
    };
    const run = (on: boolean) => {
      if (on === !!raf) return;
      if (on) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      } else {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    if (reduce) {
      paint(0, 0);
      return;
    }
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      run(onScreen && !document.hidden);
    });
    io.observe(section);
    const vis = () => run(onScreen && !document.hidden);
    document.addEventListener("visibilitychange", vis);
    window.addEventListener("resize", size);
    return () => {
      run(false);
      io.disconnect();
      document.removeEventListener("visibilitychange", vis);
      window.removeEventListener("resize", size);
    };
  }, []);

  return (
    <div className="process-specks" aria-hidden="true">
      <canvas ref={canvas} />
    </div>
  );
}
