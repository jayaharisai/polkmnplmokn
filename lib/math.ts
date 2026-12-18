export const clamp = (v: number, lo = 0, hi = 1) => (v < lo ? lo : v > hi ? hi : v);

/** smootherstep: eases in and out with no jump in speed, so stages blend without a visible seam */
export const smooth = (p: number) => (p <= 0 ? 0 : p >= 1 ? 1 : p * p * p * (p * (p * 6 - 15) + 10));

/** a random point inside the four-pointed star |x|^(2/3) + |y|^(2/3) <= 1, both coordinates in -1..1 */
export function randomInStar(out: { x: number; y: number }) {
  let x = 0;
  let y = 0;
  do {
    x = Math.random() * 2 - 1;
    y = Math.random() * 2 - 1;
  } while (Math.abs(x) ** 0.6667 + Math.abs(y) ** 0.6667 > 1);
  out.x = x;
  out.y = y;
}
