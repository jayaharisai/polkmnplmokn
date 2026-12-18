"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion, watchOnScreen } from "@/lib/env";
import { COLUMNS } from "@/content/projects";
import "./work.css";

const SPEED = [26, 34, 30, 38]; // px per second when nobody is scrolling: a slow drift
const BOOST = 1.7; // how much scrolling speeds the columns up

/** Four columns of project tiles, pinned full screen. They drift slowly (first up, next down, next up, next down)
 *  and rush while you scroll through the section. Once the pinned stretch is over, the next section comes in. */
export default function Work() {
  const section = useRef<HTMLElement>(null);
  const cols = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const sec = section.current;
    if (!sec) return;
    const still = prefersReducedMotion();
    const pos = [0, 0, 0, 0];
    const sets = [0, 0, 0, 0]; // height of one copy of each column, measured on resize
    let visible = false;
    let raf = 0;
    let last = 0;
    let lastY = window.scrollY;
    let boost = 0; // scroll distance still to be turned into movement

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      const y = window.scrollY;
      boost += (y - lastY) * BOOST;
      lastY = y;
      const take = boost * 0.14; // eased in, so a fast scroll never jerks the tiles
      boost -= take;
      cols.current.forEach((c, i) => {
        if (!c) return;
        const set = sets[i];
        if (!set) return;
        pos[i] += SPEED[i] * dt + take;
        const m = ((pos[i] % set) + set) % set;
        const ty = i % 2 === 0 ? -m : m - set; // 0 and 2 go up, 1 and 3 go down
        c.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0)`;
      });
    };
    const measure = () => cols.current.forEach((c, i) => (sets[i] = c ? c.offsetHeight / 2 : 0));
    const start = () => {
      if (still || raf || !visible || document.hidden) return;
      last = performance.now();
      lastY = window.scrollY;
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    measure();
    const ro = new ResizeObserver(measure);
    cols.current.forEach((c) => c && ro.observe(c));
    const unwatch = watchOnScreen(sec, (on) => {
      visible = on;
      if (on) start();
      else stop();
    });
    return () => {
      unwatch();
      ro.disconnect();
      stop();
    };
  }, []);

  return (
    <>
      <section className="work" id="projects" data-theme="dark" ref={section} aria-label="Projects">
        <div className="work-stage">
        <div className="work-cols">
          {COLUMNS.map((tiles, i) => (
            <div className="work-col" key={i}>
              <div className="work-track" ref={(el) => { cols.current[i] = el; }}>
                {[0, 1].map((copy) => (
                  <div className="work-set" key={copy} aria-hidden={copy ? true : undefined}>
                    {tiles.map((t) => (
                      <figure className="tile" key={t.title} style={{ aspectRatio: `1 / ${t.ratio}`, background: t.art }}>
                        <figcaption>
                          <span>{t.tag}</span>
                          <b>{t.title}</b>
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        </div>
      </section>
    </>
  );
}
