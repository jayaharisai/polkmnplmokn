// a magnetic field made of grains: a dense core that spins fast, and field lines looping out of it and back around.
// every grain rides one line (a dipole: r = L * sin^2(theta)), flowing from one pole to the other, so the whole shape
// breathes like iron filings that are alive. The nested lines turn slowly and are seen from a little above.
// shared by the picture on the learning section and by the grains that fly into it.

const FIELD = 15600; // grains riding the field lines
const CORE = 2400; // the dense heart
const SPARK = 1100; // loose grains drifting far out
export const ORB_N = FIELD + CORE + SPARK;

const TH0 = 0.3; // where a line starts and ends near the poles (radians from the axis)
const L_MIN = 0.38; // innermost and outermost line
const L_MAX = 1.4;
const SPIN = 0.26; // rad/s, the whole field turning
const CORE_SPIN = 2.8; // rad/s, the core spinning
const TILT = 0.42; // radians: we look at it from a little above
const ROLL = -0.2; // and the whole thing leans a little

export type Orb = {
  n: number;
  size: Float32Array; // grain size in px at scale 1
  a: Float32Array; // field: line size L | core, spark: radius
  b: Float32Array; // azimuth at t = 0
  c: Float32Array; // field: start position along the line 0..1 | core, spark: cos(polar angle)
  d: Float32Array; // field: flow speed along the line
  h: Float32Array; // base brightness 0..1
};

let cached: Orb | null = null;
export function getOrb(): Orb {
  if (cached) return cached;
  const n = ORB_N;
  const o: Orb = {
    n,
    size: new Float32Array(n),
    a: new Float32Array(n),
    b: new Float32Array(n),
    c: new Float32Array(n),
    d: new Float32Array(n),
    h: new Float32Array(n),
  };
  const TAU = Math.PI * 2;
  let i = 0;

  // field lines: more lines near the core, fewer far out. grains per line stay evenly spread so lines read as lines
  const LINES = 60;
  const per = Math.floor(FIELD / LINES);
  for (let l = 0; l < LINES; l++) {
    const f = l / (LINES - 1);
    const L = L_MIN + (L_MAX - L_MIN) * Math.pow(f, 1.35);
    const phi = (l * 2.399963) % TAU; // golden angle: the lines never line up into spokes
    for (let k = 0; k < per; k++, i++) {
      o.a[i] = L * (0.992 + Math.random() * 0.016);
      o.b[i] = phi + (Math.random() - 0.5) * 0.06; // a little thickness around the line
      o.c[i] = (k + Math.random()) / per;
      o.d[i] = 0.045 + 0.05 * (1 - f) + Math.random() * 0.02; // inner lines flow faster
      o.h[i] = 1 - f * 0.9;
      o.size[i] = 0.9 + Math.random() * 1.2;
    }
  }
  for (; i < FIELD; i++) {
    // the leftover grains of the rounding: scattered across the lines
    const f = Math.random();
    o.a[i] = L_MIN + (L_MAX - L_MIN) * Math.pow(f, 1.35);
    o.b[i] = Math.random() * TAU;
    o.c[i] = Math.random();
    o.d[i] = 0.05 + Math.random() * 0.05;
    o.h[i] = 1 - f * 0.9;
    o.size[i] = 0.8 + Math.random() * 1.1;
  }

  // core: a small sphere, packed tight in the middle
  for (let k = 0; k < CORE; k++, i++) {
    o.a[i] = 0.17 * Math.cbrt(Math.random());
    o.b[i] = Math.random() * TAU;
    o.c[i] = Math.random() * 2 - 1;
    o.d[i] = 0;
    o.h[i] = 1;
    o.size[i] = 0.7 + Math.random() * 1.0;
  }

  // sparks: far out, almost still
  for (; i < n; i++) {
    o.a[i] = L_MAX * (0.95 + Math.random() * 0.75);
    o.b[i] = Math.random() * TAU;
    o.c[i] = Math.random() * 2 - 1;
    o.d[i] = 0;
    o.h[i] = 0.04;
    o.size[i] = 0.7 + Math.random() * 0.9;
  }
  cached = o;
  return o;
}

const cT = Math.cos(TILT);
const sT = Math.sin(TILT);
const cR = Math.cos(ROLL);
const sR = Math.sin(ROLL);

// where the last projectOrb() put the centre, so drawOrb() can paint the glow there
let CX = 0;
let CY = 0;
let CR = 1;

/**
 * where every grain is on screen at time `t` seconds.
 * shade[i]: 0..1 = brightness of a grain on the near side, 2..3 = (2 + brightness) of a grain on the far side.
 */
export function projectOrb(o: Orb, t: number, cx: number, cy: number, R: number, px: Float32Array, py: Float32Array, shade: Float32Array, stride = 1) {
  CX = cx;
  CY = cy;
  CR = R;
  const field = SPIN * t;
  const core = CORE_SPIN * t;
  const span = Math.PI - 2 * TH0;
  for (let i = 0; i < o.n; i += stride) {
    let x: number;
    let y: number;
    let z: number;
    if (i < FIELD) {
      const u = o.c[i] + o.d[i] * t;
      const th = TH0 + span * (u - Math.floor(u)); // flows along the line, then starts again at the other pole
      const st = Math.sin(th);
      const rho = o.a[i] * st * st * st; // distance from the axis
      y = o.a[i] * st * st * Math.cos(th);
      const phi = o.b[i] + field;
      x = rho * Math.cos(phi);
      z = rho * Math.sin(phi);
    } else {
      const spin = i < FIELD + CORE ? core : field * 0.5;
      const c = o.c[i];
      const s = Math.sqrt(1 - c * c);
      const phi = o.b[i] + spin;
      x = o.a[i] * s * Math.cos(phi);
      z = o.a[i] * s * Math.sin(phi);
      y = o.a[i] * c;
    }
    const y1 = y * cT - z * sT;
    const z1 = y * sT + z * cT; // > 0: on the near side
    const xr = x * cR - y1 * sR;
    const yr = x * sR + y1 * cR;
    px[i] = cx + xr * R;
    py[i] = cy - yr * R;
    // grains on the near side burn a little brighter than the ones behind
    const heat = o.h[i] + 0.2 * z1;
    const hh = heat < 0 ? 0 : heat > 1 ? 1 : heat;
    shade[i] = z1 >= 0 ? hh : 2 + hh;
  }
}

// brightness bands: pale at the cool outer edge, vivid, then the deep violet of the hottest lines
const BAND = ["#cfb0ff", "#a35cff", "#7b2cf5"] as const;
const ALPHA = [0.7, 0.9, 1];

const BUCKET = 9; // 3 bands x 3 alpha variants
const buckets = [0, 1].map(() => Array.from({ length: BUCKET }, () => new Int32Array(ORB_N)));
const counts = [new Int32Array(BUCKET), new Int32Array(BUCKET)];

function fillLayer(ctx: CanvasRenderingContext2D, o: Orb, px: Float32Array, py: Float32Array, layer: number, scale: number) {
  const list = buckets[layer];
  const cnt = counts[layer];
  for (let k = 0; k < BUCKET; k++) {
    if (!cnt[k]) continue;
    ctx.globalAlpha = ALPHA[k % 3] * (layer === 0 ? 0.75 : 1); // the far side is a little fainter: depth
    ctx.fillStyle = BAND[(k / 3) | 0];
    ctx.beginPath();
    const arr = list[k];
    for (let j = 0; j < cnt[k]; j++) {
      const i = arr[j];
      const z = o.size[i] * scale;
      ctx.rect(px[i] - z / 2, py[i] - z / 2, z, z);
    }
    ctx.fill();
  }
}

/** paints the field: a wide glow, the far side, a bright heart, then the near side */
export function drawOrb(ctx: CanvasRenderingContext2D, o: Orb, px: Float32Array, py: Float32Array, shade: Float32Array, scale = 1, stride = 1) {
  counts[0].fill(0);
  counts[1].fill(0);
  for (let i = 0; i < o.n; i += stride) {
    const s = shade[i];
    const layer = s >= 2 ? 0 : 1; // 0 = far side, drawn first
    const heat = s >= 2 ? s - 2 : s;
    const band = heat < 0.38 ? 0 : heat < 0.72 ? 1 : 2;
    const k = band * 3 + (((i / stride) | 0) % 3);
    buckets[layer][k][counts[layer][k]++] = i;
  }

  ctx.globalAlpha = 1;
  const wide = ctx.createRadialGradient(CX, CY, 0, CX, CY, CR * 1.7);
  wide.addColorStop(0, "rgba(157,77,255,0.22)");
  wide.addColorStop(0.45, "rgba(157,77,255,0.07)");
  wide.addColorStop(1, "rgba(157,77,255,0)");
  ctx.fillStyle = wide;
  ctx.fillRect(CX - CR * 1.8, CY - CR * 1.8, CR * 3.6, CR * 3.6);

  fillLayer(ctx, o, px, py, 0, scale);

  // the heart gives off light: a hot spot between the far and the near side
  const heart = ctx.createRadialGradient(CX, CY, 0, CX, CY, CR * 0.34);
  heart.addColorStop(0, "rgba(255,255,255,0.95)");
  heart.addColorStop(0.25, "rgba(196,155,255,0.75)");
  heart.addColorStop(1, "rgba(157,77,255,0)");
  ctx.fillStyle = heart;
  ctx.fillRect(CX - CR * 0.4, CY - CR * 0.4, CR * 0.8, CR * 0.8);

  fillLayer(ctx, o, px, py, 1, scale);
  ctx.globalAlpha = 1;
}

export const orbRadius = (w: number, h: number) => Math.min(w * 0.34, h * 0.5);
