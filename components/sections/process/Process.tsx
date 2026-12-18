"use client";

import { useEffect, useRef } from "react";
import Specks from "./Specks";
import "./process.css";

const STEPS = [
  { n: "01", title: "Discover", text: "Understanding the people, the problem and the numbers before a single screen is drawn." },
  { n: "02", title: "Design", text: "Flows, wireframes and a visual system, tested early with real users so nothing is guessed." },
  { n: "03", title: "Build", text: "Accessible, production-ready interfaces that stay fast on a phone and on a slow connection." },
  { n: "04", title: "Launch", text: "Ship, measure, improve. I stay close after release until the results show." },
];

// every letter is its own span; its place in the step (--i) decides when it lights up
function letters(text: string, from: number) {
  let i = from;
  const nodes = text.split(" ").map((word, w) => (
    <span key={w}>
      <span className="word">
        {[...word].map((ch) => (
          <span className="ch" style={{ "--i": i++ } as React.CSSProperties} key={i}>
            {ch}
          </span>
        ))}
      </span>
      {" "}
    </span>
  ));
  return { nodes, end: i };
}

export default function Process() {
  const root = useRef<HTMLElement>(null);

  // the step nearest the middle of the screen is fully lit, the others dim
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const steps = [...el.querySelectorAll<HTMLElement>(".step")];
    const last = steps.map(() => -1);
    const paras = steps.map((st) => st.querySelector<HTMLElement>("p"));
    const phone = window.matchMedia("(max-width: 760px)");
    let raf = 0;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      for (let n = 0; n < steps.length; n++) {
        // reading progress: starts as the step comes up the screen, done when it is near the middle
        const top = steps[n].getBoundingClientRect().top;
        const p = reduce ? 1 : Math.min(1, Math.max(0, (vh * 0.82 - top) / (vh * 0.42)));
        // every letter restyles when --p changes, so only steps that are really changing are touched
        if (Math.abs(p - last[n]) < 0.004 && !(p !== last[n] && (p === 0 || p === 1))) continue;
        last[n] = p;
        // --p is inherited by every letter, so changing it restyles them all: on a phone the whole paragraph fades instead
        if (phone.matches) paras[n]?.style.setProperty("opacity", (0.18 + 0.82 * p).toFixed(3));
        else steps[n].style.setProperty("--p", p.toFixed(3));
      }
    };
    const request = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
    };
  }, []);

  return (
    <section ref={root} className="process" id="work" data-theme="light">
      <Specks />
      <div className="process-rail" aria-hidden="true">
        <div className="process-star" data-star suppressHydrationWarning>
          <svg viewBox="0 0 72 72">
            <path d="M36 0C36 21 51 36 72 36C51 36 36 51 36 72C36 51 21 36 0 36C21 36 36 21 36 0Z" fill="#9d4dff" />
          </svg>
        </div>
      </div>

      <div className="process-inner">
        <div className="process-left">
          <h2>From first idea to a product people use.</h2>
          <p>The same four steps on every project, so you always know what happens next and why.</p>
          <a className="process-btn" href="#contact">
            Let&rsquo;s talk
          </a>
        </div>

        <ol className="process-right">
          {STEPS.map((s) => {
            const t = letters(s.title, 0);
            const d = letters(s.text, t.end);
            return (
              <li className="step" key={s.n} style={{ "--n": d.end } as React.CSSProperties} aria-label={`${s.title}. ${s.text}`}>
                <span className="step-n" aria-hidden="true">{s.n}</span>
                <h3 aria-hidden="true">{t.nodes}</h3>
                <p aria-hidden="true">{d.nodes}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
