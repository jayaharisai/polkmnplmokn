"use client";

import { useState } from "react";
import Image from "next/image";

/** the four photos used for every card for now */
export const PHOTOS = [35821709, 41293583, 34151968, 37542463].map((id) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg`);

/** random-looking but fixed (seeded) so the server and the browser agree; never repeats a photo within the last two cards */
const PICK: number[] = (() => {
  let a = 20261217;
  const rnd = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const out: number[] = [];
  for (let i = 0; i < 200; i++) {
    const free = PHOTOS.map((_, n) => n).filter((n) => n !== out[i - 1] && n !== out[i - 2]);
    out.push(free[Math.floor(rnd() * free.length)]);
  }
  return out;
})();

/** Pexels resizes on its own servers: a 400px card downloads about 18KB, not a 16MB original */
const pexels = ({ src, width }: { src: string; width: number }) => `${src}?auto=compress&cs=tinysrgb&w=${width}`;

export default function PostImage({ index, sizes, priority }: { index: number; sizes: string; priority?: boolean }) {
  const [ok, setOk] = useState(false);
  return <Image loader={pexels} ref={(el) => { if (el && !ok && el.complete && el.naturalWidth) setOk(true); }} onLoad={() => setOk(true)} className={ok ? "art in" : "art"} src={PHOTOS[PICK[index % PICK.length]]} alt="" fill sizes={sizes} priority={priority} draggable={false} />;
}
