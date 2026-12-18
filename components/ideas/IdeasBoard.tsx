"use client";

import Link from "next/link";
import { memo, useEffect, useMemo, useRef, useState } from "react";
import { IDEAS, type Idea } from "@/content/ideas";
import { reveal } from "@/lib/reveal";
import { useSaved } from "@/lib/saved";
import PostImage from "@/components/posts/PostImage";

const PAGE = 8;
const TABS = ["Latest", "Featured", "Saved"] as const;
type Tab = (typeof TABS)[number];

const fmt = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1).replace(".0", "")}K` : `${n}`);

const Row = memo(function Row({ idea, index, saved, onSave }: { idea: Idea; index: number; saved: boolean; onSave: (id: string) => void }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => (ref.current ? reveal(ref.current) : undefined), []);
  return (
    <article ref={ref} className="idea">
      <div className="idea-main">
        <p className="idea-meta">
          <span className={`st ${idea.status.toLowerCase()}`}>{idea.status}</span>
          <span>{idea.topic}</span>
          <span>·</span>
          <span>{idea.date}</span>
          <span>·</span>
          <span>{idea.read} min read</span>
        </p>
        <h2>
          <Link href={`/ideas/${idea.id}`}>{idea.title}</Link>
        </h2>
        <p className="idea-ex">{idea.excerpt}</p>
        <div className="idea-acts">
          <span title="Likes">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" /></svg>
            {fmt(idea.likes)}
          </span>
          <span title="Comments">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4V5Z" /></svg>
            {idea.comments}
          </span>
          <Link className="more" href={`/ideas/${idea.id}`}>Read idea</Link>
          <button type="button" className={saved ? "save on" : "save"} onClick={() => onSave(idea.id)} aria-pressed={saved} aria-label={saved ? "Remove bookmark" : "Save idea"}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12v17l-6-4-6 4V4Z" /></svg>
          </button>
        </div>
      </div>
      <Link className="idea-img" href={`/ideas/${idea.id}`} tabIndex={-1} aria-hidden="true">
        <PostImage index={index + 5} sizes="(max-width: 760px) 30vw, 320px" />
      </Link>
    </article>
  );
});

export default function IdeasBoard() {
  const [tab, setTab] = useState<Tab>("Latest");
  const [count, setCount] = useState(PAGE);
  const end = useRef<HTMLDivElement>(null);

  const { saved, toggle: save } = useSaved();

  // this page scrolls natively and drops the page-wide effects
  useEffect(() => {
    document.documentElement.classList.add("plain");
    return () => document.documentElement.classList.remove("plain");
  }, []);

  const list = useMemo(() => IDEAS.map((idea, index) => ({ idea, index })).filter(({ idea }) => (tab === "Featured" ? idea.featured : tab === "Saved" ? saved.has(idea.id) : true)), [tab, saved]);
  const shown = list.slice(0, count);

  useEffect(() => {
    const el = end.current;
    if (!el || count >= list.length) return;
    const io = new IntersectionObserver((e) => e[0].isIntersecting && setCount((c) => c + PAGE), { rootMargin: "1200px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [count, list.length]);

  return (
    <div className="ib">
      <header className="ib-head">
        <h1>Ideas</h1>
        <p>Half-formed thoughts, experiments and things I want to build. Some ship, some stay ideas.</p>
      </header>
      <div className="ib-tabs" role="tablist" aria-label="Ideas">
        {TABS.map((t) => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} className={tab === t ? "on" : ""} onClick={() => { setTab(t); setCount(PAGE); }}>
            {t}{t === "Saved" && saved.size > 0 ? ` (${saved.size})` : ""}
          </button>
        ))}
      </div>
      <div className="ib-list">
        {shown.map(({ idea, index }) => (
          <Row key={idea.id} idea={idea} index={index} saved={saved.has(idea.id)} onSave={save} />
        ))}
        {list.length === 0 && <p className="ib-empty">{tab === "Saved" ? "Nothing saved yet. Tap the bookmark on any idea." : "Nothing here yet."}</p>}
      </div>
      {count < list.length && <div ref={end} className="ib-end" aria-hidden="true" />}
    </div>
  );
}
