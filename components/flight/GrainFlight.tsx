"use client";

import { useEffect, useRef } from "react";
import { wordStore } from "@/components/sand-word/store";
import type { Field } from "@/components/sand-word/particles";
import { getOrb, orbRadius, projectOrb } from "@/components/sections/learning/orb-math";
import { clamp, randomInStar, smooth } from "@/lib/math";
import { TONES } from "@/lib/palette";
import { fitCanvas, grainScale, quality, uiScale } from "@/lib/env";
import { onResize, onScroll, pageTop } from "@/lib/scroll";
import "./flight.css";

// As the page scrolls to the next section, the grains of the finished word lift off, split into a left and a right stream,
// curve across the screen and pack together into the star that sits in the middle of that section.
// Further down, the star bursts into thousands of grains that fly out and settle into the planet behind the learning cards.
// Everything is driven by the scroll position, so scrolling back up pours the star back into the word.

const STAR_R = 36; // matches the star in the process section (4.5rem wide), in design pixels; scaled by uiScale()

type Plan = {
  field: Field;
  sk: number; // star size on this screen / the design size
  ox: Float32Array; // place inside the star
  oy: Float32Array;
  wait: Float32Array; // 0..1, when this grain leaves
  bx: Float32Array; // how far the curve bends sideways and up
  by: Float32Array;
};

const pt = { x: 0, y: 0 };

function makePlan(field: Field, k: number, sk: number): Plan {
  const n = field.n;
  const plan: Plan = {
    field,
    sk,
    ox: new Float32Array(n),
    oy: new Float32Array(n),
    wait: new Float32Array(n),
    bx: new Float32Array(n),
    by: new Float32Array(n),
  };
  let minX = Infinity;
  let maxX = -Infinity;
  for (let i = 0; i < n; i++) {
    minX = Math.min(minX, field.tx[i]);
    maxX = Math.max(maxX, field.tx[i]);
  }
  const mid = (minX + maxX) / 2;
  for (let i = 0; i < n; i++) {
    // a point inside the four-pointed star |x|^(2/3) + |y|^(2/3) <= 1
    randomInStar(pt);
    plan.ox[i] = pt.x * STAR_R * k * sk;
    plan.oy[i] = pt.y * STAR_R * k * sk;
    const side = field.tx[i] < mid ? -1 : 1; // the left half of the word flows left, the right half flows right
    plan.wait[i] = 0.55 * Math.random() + 0.45 * (1 - Math.abs(field.tx[i] - mid) / Math.max(1, (maxX - minX) / 2));
    plan.bx[i] = side * (50 + Math.random() * 260) * k;
    plan.by[i] = -(30 + Math.random() * 190) * k;
  }
  return plan;
}

type Burst = { wait: Float32Array; bx: Float32Array; by: Float32Array; ox: Float32Array; oy: Float32Array; px: Float32Array; py: Float32Array; sh: Float32Array };

function makeBurst(n: number, k: number, sk: number): Burst {
  const b: Burst = {
    wait: new Float32Array(n),
    bx: new Float32Array(n),
    by: new Float32Array(n),
    ox: new Float32Array(n),
    oy: new Float32Array(n),
    px: new Float32Array(n),
    py: new Float32Array(n),
    sh: new Float32Array(n),
  };
  for (let i = 0; i < n; i++) {
    randomInStar(pt);
    b.ox[i] = pt.x * STAR_R * k * sk;
    b.oy[i] = pt.y * STAR_R * k * sk;
    b.wait[i] = Math.random();
    const a = Math.random() * Math.PI * 2;
    const r = (80 + Math.random() * 300) * k;
    b.bx[i] = Math.cos(a) * r; // the grains first swell outward in every direction
    b.by[i] = Math.sin(a) * r;
  }
  return b;
}

export default function GrainFlight() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cEl = canvas.current;
    const ctx = cEl?.getContext("2d");
    if (!cEl || !ctx) return;
    const root = document.documentElement;

    let plan: Plan | null = null;
    let k = 1; // ui scale: 1 at 1440×900, larger on bigger screens
    let star: HTMLElement | null = null;
    let section: HTMLElement | null = null;
    let orbEl: HTMLElement | null = null;
    let orbSection: HTMLElement | null = null;
    let sectionTop = 1;
    let orbTop = 0;
    let dirty = false; // something is on the canvas / on the flag, so it needs clearing
    let vw = 0;
    let vh = 0;
    let cw = 0; // the canvas bitmap's size in CSS px. it only ever grows while the width stays the same,
    let ch = 0; // so the address bar sliding in and out of view never reallocates (and flashes) the canvas
    let stride = 1; // phones draw every 2nd or 3rd grain, a bit larger: the same picture for a third of the work
    let sizeMul = 1;

    const measure = () => {
      star = document.querySelector<HTMLElement>("[data-star]");
      section = star?.closest<HTMLElement>("section") ?? null;
      orbEl = document.querySelector<HTMLElement>("[data-orb]");
      orbSection = orbEl?.closest<HTMLElement>("section") ?? null;
      sectionTop = section ? Math.max(1, pageTop(section)) : 1;
      orbTop = orbSection ? pageTop(orbSection) : 0;
    };
    const size = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      const barOnly = vw === cw && vh <= ch && vh >= ch - 240; // just the browser bar moving
      if (!barOnly) {
        cw = vw;
        ch = vh;
        cEl.style.width = `${cw}px`;
        cEl.style.height = `${ch}px`;
        fitCanvas(cEl, ctx, cw, ch, 1.5); // full-screen canvas of tiny grains: 1.5x looks the same as 2x with 44% fewer pixels
      }
      stride = Math.max(1, Math.min(3, Math.round(1 / quality())));
      sizeMul = grainScale(stride);
      const nk = uiScale();
      if (nk !== k) {
        k = nk;
        plan = null;
        burst = null;
      }
      measure();
    };

    const idle = () => {
      if (!dirty) return;
      dirty = false;
      ctx.clearRect(0, 0, cw, ch);
      root.removeAttribute("data-flight");
    };

    let burst: Burst | null = null;

    const frame = (y: number) => {

      // stage 2: 0 when the learning section appears at the bottom of the screen, 1 when it is in place
      const g = orbSection ? clamp((y - (orbTop - vh)) / vh) : 0;
      const { field, canvas: wc, ready } = wordStore;
      const f = section ? clamp(y / sectionTop) : 0;
      const stage2 = g > 0.0005 && g < 1;

      // read every position first, then write: no layout is forced in the middle of the frame
      const sr = star?.getBoundingClientRect();
      const stage1 = !!(star && sr && sr.width > 0 && field && wc && ready && f >= 0.0005);
      const cr = stage1 && wc ? wc.getBoundingClientRect() : null;
      const orbRect = stage2 && orbEl ? orbEl.getBoundingClientRect() : null;

      if (orbEl) orbEl.style.opacity = String(smooth((g - 0.8) / 0.2));
      root.toggleAttribute("data-orb-ready", g >= 0.92); // the cards come in only once the planet is in place, so they sit in front of it
      if (star && sr && sr.width > 0) star.style.opacity = String(smooth((f - 0.9) / 0.1) * (1 - smooth(g / 0.25)));

      if (!stage1 && !stage2) return idle();
      dirty = true;
      ctx.clearRect(0, 0, cw, ch);

      if (stage1 && sr && field && wc && cr) {
        root.setAttribute("data-flight", "");
        const alpha = 1 - smooth((f - 0.94) / 0.06);
        if (alpha > 0) {
          const sk = sr.width / (2 * STAR_R * k); // phones draw a smaller star: the grains pack into its real size
          if (!plan || plan.field !== field || Math.abs(plan.sk - sk) > 0.02) plan = makePlan(field, k, sk);
          ctx.globalAlpha = alpha;
          const cx = sr.left + sr.width / 2;
          const cy = sr.top + sr.height / 2;
          const third = Math.ceil(field.n / 3);
          let tone = 0;
          ctx.fillStyle = TONES[0];
          ctx.beginPath();
          for (let i = 0; i < field.n; i += stride) {
            const t = Math.min(2, (i / third) | 0);
            if (t !== tone) {
              ctx.fill();
              ctx.beginPath();
              tone = t;
              ctx.fillStyle = TONES[tone];
            }
            const q = smooth((f - plan.wait[i] * 0.45) / 0.55);
            const sx = cr.left + field.tx[i];
            const sy = cr.top + field.ty[i];
            const ex = cx + plan.ox[i];
            const ey = cy + plan.oy[i];
            const px = (sx + ex) / 2 + plan.bx[i];
            const py = (sy + ey) / 2 + plan.by[i];
            const a = (1 - q) * (1 - q);
            const b = 2 * (1 - q) * q;
            const c = q * q;
            const s = (field.size[i] + (1.5 - field.size[i]) * q) * k * sizeMul;
            ctx.rect(a * sx + b * px + c * ex - s / 2, a * sy + b * py + c * ey - s / 2, s, s);
          }
          ctx.fill();
          ctx.globalAlpha = 1;
        }
      } else {
        root.removeAttribute("data-flight");
      }

      if (stage2 && orbEl && orbRect) {
        const o = getOrb();
        if (!burst) burst = makeBurst(o.n, k, sr && sr.width > 0 ? sr.width / (2 * STAR_R * k) : 1);
        const B = burst;
        const tx = orbRect.left + orbRect.width / 2; // the planet rises into place as the section scrolls in
        const ty = orbRect.top + orbRect.height / 2;
        projectOrb(o, performance.now() / 1000, tx, ty, orbRadius(vw, vh), B.px, B.py, B.sh, stride);
        const ox = sr && sr.width > 0 ? sr.left + sr.width / 2 : vw / 2; // the burst starts exactly where the star sits
        const oy = sr && sr.width > 0 ? sr.top + sr.height / 2 : vh / 2;
        ctx.globalAlpha = 1 - smooth((g - 0.85) / 0.15);
        for (let tone = 0; tone < 3; tone++) {
          ctx.fillStyle = TONES[tone];
          ctx.beginPath();
          for (let j = tone; j * stride < o.n; j += 3) {
            const i = j * stride;
            const q = smooth((g - B.wait[i] * 0.4) / 0.6);
            const sx = ox + B.ox[i];
            const sy = oy + B.oy[i];
            const cx = (sx + B.px[i]) / 2 + B.bx[i] * (1 - q * 0.4);
            const cy = (sy + B.py[i]) / 2 + B.by[i] * (1 - q * 0.4);
            const a = (1 - q) * (1 - q);
            const b = 2 * (1 - q) * q;
            const c = q * q;
            const s = (1.5 * sizeMul + (o.size[i] * sizeMul - 1.5 * sizeMul) * q) * k;
            ctx.rect(a * sx + b * cx + c * B.px[i] - s / 2, a * sy + b * cy + c * B.py[i] - s / 2, s, s);
          }
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
    };

    size();
    const offScroll = onScroll(frame);
    const offResize = onResize(size);
    const ro = new ResizeObserver(() => {
      measure(); // the page got taller or shorter (fonts, images): section positions moved
      frame(window.scrollY);
    });
    ro.observe(document.body);
    return () => {
      offScroll();
      offResize();
      ro.disconnect();
      root.removeAttribute("data-flight");
    };
  }, []);

  return <canvas ref={canvas} className="flight" aria-hidden="true" />;
}
