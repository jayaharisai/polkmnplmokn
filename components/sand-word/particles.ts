// the engine behind SandWord: grains rush in, whirl into a spinning ball (a rasengan), then burst out and settle into the shape of a word.
// no React in here; typed arrays and one draw call per grain, so thousands of grains stay smooth.

import { smooth } from "@/lib/math";
import { TONES } from "@/lib/palette";

const T_IN = 650; // ms: rush in from the screen edge to the ball
const T_SPIN = 650; // ms: the ball spins
const T_SET = 650; // ms: the ball opens and the grains settle onto the letters
const DELAY = 350; // ms: spread of start times, so the grains arrive as a stream
export const DURATION = DELAY + T_IN + T_SPIN + T_SET;


export type Box = { x: number; y: number; w: number; h: number };

export type Field = {
  n: number;
  w: number;
  h: number;
  tx: Float32Array; // where each grain ends up
  ty: Float32Array;
  sx: Float32Array; // where it comes from
  sy: Float32Array;
  delay: Float32Array;
  lift: Float32Array; // latitude on the ball, 0 (south) to 1 (north)
  phase: Float32Array; // start angle around the ball
  size: Float32Array;
  ax: number; // centre of the ball
  ay: number;
  radius: number;
};

const END = T_IN + T_SPIN + T_SET;

/** the points that make up `text`, read from the pixels of an off-screen drawing of it. returns x,y pairs */
export function sampleText(text: string, cs: CSSStyleDeclaration, w: number, h: number): Float32Array {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.ceil(w));
  c.height = Math.max(1, Math.ceil(h));
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) return new Float32Array(0);

  const px = parseFloat(cs.fontSize);
  ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${px}px ${cs.fontFamily}`;
  if ("letterSpacing" in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = cs.letterSpacing;
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#000";
  // the baseline sits where CSS puts it: the font's own ascent + descent, centred in the line box
  const m = ctx.measureText("M");
  const asc = m.fontBoundingBoxAscent ?? px * 0.9;
  const desc = m.fontBoundingBoxDescent ?? px * 0.25;
  ctx.fillText(text, parseFloat(cs.paddingLeft) || 0, (h - (asc + desc)) / 2 + asc);

  const { data, width, height } = ctx.getImageData(0, 0, c.width, c.height);
  const step = Math.max(2, px / 50);
  const out: number[] = [];
  for (let y = step / 2; y < height; y += step) {
    for (let x = step / 2; x < width; x += step) {
      if (data[((y | 0) * width + (x | 0)) * 4 + 3] > 110) {
        out.push(x + (Math.random() - 0.5) * step * 0.7, y + (Math.random() - 0.5) * step * 0.7);
      }
    }
  }
  // shuffle, so the three tones are spread evenly over the word
  const n = out.length / 2;
  for (let i = n - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [out[i * 2], out[j * 2]] = [out[j * 2], out[i * 2]];
    [out[i * 2 + 1], out[j * 2 + 1]] = [out[j * 2 + 1], out[i * 2 + 1]];
  }
  return new Float32Array(out);
}

/** lays out the whole animation for a canvas of w x h, with the word sitting in `box` (canvas coordinates) */
export function createField(points: Float32Array, w: number, h: number, box: Box): Field {
  const n = points.length / 2;
  const f: Field = {
    n,
    w,
    h,
    tx: new Float32Array(n),
    ty: new Float32Array(n),
    sx: new Float32Array(n),
    sy: new Float32Array(n),
    delay: new Float32Array(n),
    lift: new Float32Array(n),
    phase: new Float32Array(n),
    size: new Float32Array(n),
    ax: box.x + box.w * 0.5,
    ay: box.y + box.h * 0.5,
    radius: Math.max(24, Math.min(box.h * 0.85, w * 0.2)),
  };
  const step = Math.max(2, (box.h * 0.8) / 50);
  for (let i = 0; i < n; i++) {
    f.tx[i] = box.x + points[i * 2];
    f.ty[i] = box.y + points[i * 2 + 1];
    // grains arrive from all around: any side of the screen, plus the corners
    const side = (Math.random() * 4) | 0;
    const out = 30 + Math.random() * 180;
    const along = Math.random();
    f.sx[i] = side === 0 ? -out : side === 1 ? w + out : w * along;
    f.sy[i] = side === 2 ? -out : side === 3 ? h + out : h * along;
    f.delay[i] = Math.random() * DELAY;
    f.lift[i] = Math.random();
    f.phase[i] = Math.random() * Math.PI * 2;
    f.size[i] = step * 0.85 + Math.random() * 0.7;
  }
  return f;
}

// scratch output of orbit(): a grain's place on the ball and how near the viewer it is
let OX = 0;
let OY = 0;
let DEPTH = 0;

// the rasengan: a ball of grains that spins fast around a tilted axis. `open` grows the ball as it bursts into the word
function orbit(f: Field, i: number, ms: number, open: number) {
  const k = f.lift[i] * 2 - 1; // -1 (south pole) .. 1 (north pole)
  const R = f.radius * (1 + open * 0.5);
  const ring = Math.sqrt(1 - k * k) * R;
  const a = f.phase[i] + (9 + 5 * (1 - Math.abs(k))) * (ms / 1000); // the equator whirls fastest
  const x = ring * Math.cos(a);
  const z = ring * Math.sin(a);
  const y = k * R;
  const tilt = -0.5; // radians: the axis leans, like the ball in his palm
  OX = f.ax + x * Math.cos(tilt) - y * Math.sin(tilt);
  OY = f.ay + x * Math.sin(tilt) + y * Math.cos(tilt) + z * 0.18;
  DEPTH = Math.sin(a);
}

/**
 * draws the animation `t` ms in. pass Infinity for the finished picture.
 * a grain's path is one continuous blend: edge -> ball -> letter, so it never changes speed abruptly.
 * grains of one tone go into a single path and are filled once.
 */
export function draw(ctx: CanvasRenderingContext2D, f: Field, t: number) {
  ctx.clearRect(0, 0, f.w, f.h);
  const third = Math.ceil(f.n / 3);
  let tone = 0;
  ctx.fillStyle = TONES[0];
  ctx.beginPath();
  for (let i = 0; i < f.n; i++) {
    if (i > 0 && i % third === 0) {
      ctx.fill();
      ctx.beginPath();
      ctx.fillStyle = TONES[++tone];
    }
    const ms = t - f.delay[i];
    if (ms <= 0) continue;
    let x = f.tx[i];
    let y = f.ty[i];
    let s = f.size[i];

    if (ms < END) {
      const eIn = smooth(ms / T_IN);
      const eSet = smooth((ms - T_IN - T_SPIN) / T_SET);
      orbit(f, i, ms, eSet); // the ball swells open as the grain lands
      const ix = f.sx[i] + (OX - f.sx[i]) * eIn;
      const iy = f.sy[i] + (OY - f.sy[i]) * eIn - Math.sin(Math.min(1, ms / T_IN) * Math.PI) * 40 * (1 - eSet);
      x = ix + (f.tx[i] - ix) * eSet;
      y = iy + (f.ty[i] - iy) * eSet;
      s *= 1 + 0.35 * DEPTH * (1 - eSet);
    }
    ctx.rect(x - s / 2, y - s / 2, s, s);
  }
  ctx.fill();
}
