"use client";

import { useEffect, useRef } from "react";
import Orb from "./Orb";
import { TOPICS, LEARN_QUOTE } from "@/content/learning";
import "./learning.css";

export default function Learning() {
  const root = useRef<HTMLElement>(null);

  // cards rise in one after another as they reach the screen
  useEffect(() => {
    const cards = [...root.current!.querySelectorAll<HTMLElement>(".card")];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      },
      { threshold: 0.18 },
    );
    cards.forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, []);

  let n = 0;
  const card = (i: number) => ({ "--i": i } as React.CSSProperties);

  return (
    <section ref={root} className="learn" id="learning" data-theme="light">
      <Orb />
      <div className="learn-grid">
        <header className="card card-head" style={card(n++)}>
          <h2>
            <i className="dot" aria-hidden="true" />
            What I&rsquo;m learning
          </h2>
          <p>Topics I&rsquo;m exploring right now, and sharing with you as I go.</p>
        </header>

        {TOPICS.slice(0, 2).map((t) => (
          <article className="card" style={card(n++)} key={t.title}>
            <div className="card-top"><span className="chip">{t.tag}</span><span className="card-n">{String(TOPICS.indexOf(t) + 1).padStart(2, "0")}</span></div>
            <div><h3>{t.title}</h3><p>{t.text}</p></div>
          </article>
        ))}

        {TOPICS.slice(2, 6).map((t) => (
          <article className="card" style={card(n++)} key={t.title}>
            <div className="card-top"><span className="chip">{t.tag}</span><span className="card-n">{String(TOPICS.indexOf(t) + 1).padStart(2, "0")}</span></div>
            <div><h3>{t.title}</h3><p>{t.text}</p></div>
          </article>
        ))}

        <blockquote className="card card-quote" style={card(n++)}>
          {LEARN_QUOTE}
        </blockquote>

        {TOPICS.slice(6).map((t) => (
          <article className="card" style={card(n++)} key={t.title}>
            <div className="card-top"><span className="chip">{t.tag}</span><span className="card-n">{String(TOPICS.indexOf(t) + 1).padStart(2, "0")}</span></div>
            <div><h3>{t.title}</h3><p>{t.text}</p></div>
          </article>
        ))}

        <a className="card card-dark" style={card(n++)} href="#contact" id="contact-card">
          <span>Want to learn together?</span>
          <b aria-hidden="true">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </b>
        </a>
      </div>
    </section>
  );
}
