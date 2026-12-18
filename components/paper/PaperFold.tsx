import "./paper.css";

// one sheet of black paper that was crumpled / folded and opened again.
// the sheet is a mesh of flat facets with random heights. every facet is lit by one light from the top left,
// so the tone of each facet comes from its real angle, and every crease is the edge between two facets:
// a sharp dark line on the shadow side and a thin highlight on the lit side, stronger where the angle is steeper.
// all computed on the server with a seeded hash, so the markup is static and costs nothing while the page runs.

const COLS = 4;
const ROWS = 3;
const JITTER = 0.34; // how far vertices wander from the grid, in cells
const HEIGHT = 70; // facet relief, in viewBox units
const LIGHT = norm([-0.55, -0.65, 0.52]);
const FLAT = LIGHT[2]; // brightness of a perfectly flat facet

function norm(v: number[]) {
  const l = Math.hypot(v[0], v[1], v[2]);
  return [v[0] / l, v[1] / l, v[2] / l];
}

// deterministic 0..1 noise from an integer pair
function hash(a: number, b: number, s: number) {
  let h = (a * 374761393 + b * 668265263 + s * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

type V = { x: number; y: number; z: number };
type Tri = { p: [number, number, number]; s: number };

function build() {
  const cw = 1000 / COLS;
  const ch = 1000 / ROWS;
  const vs: V[] = [];
  for (let r = 0; r <= ROWS; r++) {
    for (let c = 0; c <= COLS; c++) {
      const edgeX = c === 0 || c === COLS;
      const edgeY = r === 0 || r === ROWS;
      vs.push({
        x: c * cw + (edgeX ? 0 : (hash(c, r, 1) - 0.5) * 2 * JITTER * cw),
        y: r * ch + (edgeY ? 0 : (hash(c, r, 2) - 0.5) * 2 * JITTER * ch),
        z: (hash(c, r, 3) - 0.5) * 2 * HEIGHT,
      });
    }
  }
  const id = (c: number, r: number) => r * (COLS + 1) + c;

  const tris: Tri[] = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const a = id(c, r), b = id(c + 1, r), d = id(c, r + 1), e = id(c + 1, r + 1);
      const flip = hash(c, r, 4) > 0.5;
      const pair: [number, number, number][] = flip ? [[a, b, e], [a, e, d]] : [[a, b, d], [b, e, d]];
      for (const p of pair) tris.push({ p, s: 0 });
    }
  }

  // shade each facet from its normal
  for (const t of tris) {
    const [A, B, C] = t.p.map((i) => vs[i]);
    const u = [B.x - A.x, B.y - A.y, B.z - A.z];
    const w = [C.x - A.x, C.y - A.y, C.z - A.z];
    let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    if (n[2] < 0) n = n.map((q) => -q);
    n = norm(n);
    t.s = n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2] - FLAT;
  }

  // interior edges, with the two facets that meet there
  const edges = new Map<string, number[]>();
  tris.forEach((t, i) => {
    for (let k = 0; k < 3; k++) {
      const a = t.p[k], b = t.p[(k + 1) % 3];
      const key = a < b ? `${a}-${b}` : `${b}-${a}`;
      (edges.get(key) ?? edges.set(key, []).get(key)!).push(i);
    }
  });

  return { vs, tris, edges };
}

const { vs, tris, edges } = build();

const pt = (i: number) => `${vs[i].x.toFixed(1)},${vs[i].y.toFixed(1)}`;

export default function PaperFold() {
  return (
    <svg className="paper" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <filter id="paper-soften" x="-2%" y="-2%" width="104%" height="104%">
          <feGaussianBlur stdDeviation="0.6" />
        </filter>
      </defs>

      {/* facets: tone from the angle to the light */}
      <g>
        {tris.map((t, i) => (
          <polygon
            key={i}
            points={t.p.map(pt).join(" ")}
            fill={t.s >= 0 ? "#fff" : "#000"}
            fillOpacity={Math.min(0.05, Math.abs(t.s) * 0.16)}
          />
        ))}
      </g>

      {/* creases: where two facets meet at an angle */}
      <g fill="none" filter="url(#paper-soften)">
        {[...edges.entries()].map(([key, owners]) => {
          if (owners.length < 2) return null;
          const diff = Math.abs(tris[owners[0]].s - tris[owners[1]].s);
          const k = Math.min(1, diff * 3.2);
          if (k < 0.1) return null;
          const [a, b] = key.split("-").map(Number);
          const d = `M ${vs[a].x.toFixed(1)} ${vs[a].y.toFixed(1)} L ${vs[b].x.toFixed(1)} ${vs[b].y.toFixed(1)}`;
          return (
            <g key={key}>
              <path d={d} stroke="#000" strokeOpacity={0.18 * k} strokeWidth="9" vectorEffect="non-scaling-stroke" />
              <path d={d} stroke="#000" strokeOpacity={0.6 * k} strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
              <path d={d} transform="translate(1.4 1.1)" stroke="#fff" strokeOpacity={0.12 * k} strokeWidth="0.9" vectorEffect="non-scaling-stroke" />
            </g>
          );
        })}
      </g>
    </svg>
  );
}
