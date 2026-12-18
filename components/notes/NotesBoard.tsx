"use client";

import Link from "next/link";
import { memo, useEffect, useMemo, useRef, useState } from "react";
import { ALL_NOTES, TRACKS, type FullNote } from "@/content/notes";
import { reveal } from "@/lib/reveal";
import PostImage from "@/components/posts/PostImage";

const PAGE = 12; // cards added each time the end of the grid comes near

const Card = memo(function Card({ n, index }: { n: FullNote; index: number }) {
  const ref = useRef<HTMLAnchorElement>(null);
  useEffect(() => (ref.current ? reveal(ref.current) : undefined), []);
  return (
    <Link ref={ref} href={`/notes/${n.id}`} className="ncard">
      <span className="nc-img">
        <PostImage index={index} sizes="(max-width: 640px) 50vw, (max-width: 900px) 33vw, (max-width: 1200px) 25vw, 20vw" />
        <i className="nc-badge">{n.track}</i>
        <i className="nc-time">{n.min} min</i>
      </span>
      <span className="nc-body">
        <b>{n.title}</b>
        <span className="nc-desc">{n.summary}</span>
      </span>
    </Link>
  );
});

export default function NotesBoard() {
  const [q, setQ] = useState("");
  const [track, setTrack] = useState("all");
  const [count, setCount] = useState(PAGE);
  const end = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  // press "/" anywhere to jump to the search, Escape to clear it
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key === "/" && !/INPUT|TEXTAREA/.test(t.tagName)) {
        e.preventDefault();
        input.current?.focus();
      }
      if (e.key === "Escape" && document.activeElement === input.current) {
        setQ("");
        input.current?.blur();
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);

  // this page scrolls natively and drops the page-wide effects
  useEffect(() => {
    document.documentElement.classList.add("plain");
    return () => document.documentElement.classList.remove("plain");
  }, []);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return ALL_NOTES.map((n, index) => ({ n, index })).filter(({ n }) => (track === "all" || n.trackId === track) && (!s || `${n.title} ${n.summary} ${n.track} ${n.level} ${n.points.join(" ")}`.toLowerCase().includes(s)));
  }, [q, track]);
  const shown = list.slice(0, count);

  // lazy loading: add the next batch only when the end of the grid is a screen or two away
  useEffect(() => {
    const el = end.current;
    if (!el || count >= list.length) return;
    const io = new IntersectionObserver((e) => e[0].isIntersecting && setCount((c) => c + PAGE), { rootMargin: "1400px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [count, list.length]);

  const tabs = [{ id: "all", title: "All notes" }, ...TRACKS.map((t) => ({ id: t.id, title: t.title }))];

  return (
    <div className="nb">
      <div className="nb-top">
        <h1>Notes</h1>
        <div className="nb-search" role="search">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" /><path d="m20 20-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          <input ref={input} type="text" inputMode="search" autoComplete="off" spellCheck={false} value={q} onChange={(e) => { setQ(e.target.value); setCount(PAGE); }} placeholder="Search notes" aria-label="Search notes" />
          {q ? (
            <button type="button" className="nb-clear" aria-label="Clear search" onClick={() => { setQ(""); input.current?.focus(); }}>
              <span />
              <span />
            </button>
          ) : (
            <kbd aria-hidden="true">/</kbd>
          )}
        </div>
      </div>

      <div className="nb-tabs" role="tablist" aria-label="Topics">
        {tabs.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={track === t.id} className={track === t.id ? "on" : ""} onClick={() => { setTrack(t.id); setCount(PAGE); }}>
            {t.title}
          </button>
        ))}
      </div>

      <p className="nb-count" aria-live="polite">
        {list.length} {list.length === 1 ? "note" : "notes"}
      </p>

      {list.length === 0 ? (
        <p className="nb-empty">Nothing matches “{q}”. Try another word.</p>
      ) : (
        <div className="ngrid">
          {shown.map(({ n, index }) => (
            <Card key={n.id} n={n} index={index} />
          ))}
        </div>
      )}
      {count < list.length && <div ref={end} className="nb-end" aria-hidden="true" />}
    </div>
  );
}
