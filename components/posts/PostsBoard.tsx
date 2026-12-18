"use client";

import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { BODY, POSTS, type Post } from "@/content/posts";
import { reveal } from "@/lib/reveal";
import PostImage from "./PostImage";

type Opened = { post: Post; rect: DOMRect; index: number };

const Card = memo(function Card({ post, index, hidden, onOpen }: { post: Post; index: number; hidden: boolean; onOpen: (p: Post, el: HTMLElement, i: number) => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    return reveal(el);
  }, []);
  return (
    <button
      ref={ref}
      type="button"
      className="pcard"
      data-slug={post.slug}
      style={{ "--h": post.h, visibility: hidden ? "hidden" : undefined } as React.CSSProperties}
      aria-haspopup="dialog"
      onClick={(e) => onOpen(post, e.currentTarget, index)}
    >
      <PostImage index={index} sizes="(max-width: 760px) 50vw, (max-width: 1100px) 33vw, 25vw" />
      <span className="pcard-chip">{post.category}</span>
      <span className="pcard-info">
        <b>{post.title}</b>
        <i>{post.read} min · {post.date}</i>
      </span>
    </button>
  );
});

function finalRect() {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const small = vw <= 760;
  const w = small ? vw - 20 : Math.min(1120, vw - 64);
  const h = small ? vh - 24 : Math.min(660, vh - 64);
  return { left: (vw - w) / 2, top: (vh - h) / 2, width: w, height: h };
}

function Modal({ opened, onClose }: { opened: Opened; onClose: () => void }) {
  const { post, rect, index } = opened;
  const card = useRef<HTMLDivElement>(null);
  const bg = useRef<HTMLDivElement>(null);
  const closing = useRef(false);
  const dur = useRef(720);
  const body = useMemo(() => [0, 1, 2].map((n) => BODY[(index * 3 + n) % BODY.length]), [index]);

  const box = (r: { left: number; top: number; width: number; height: number }) => ({ left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });

  useLayoutEffect(() => {
    const el = card.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    dur.current = reduce ? 1 : 720;
    const to = finalRect();
    const opts = { duration: dur.current, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" as const };
    el.animate([{ ...box(rect), transform: "rotateY(0deg)" }, { ...box(to), transform: "rotateY(180deg)" }], opts);
    bg.current!.animate([{ opacity: 0 }, { opacity: 1 }], { ...opts, duration: reduce ? 1 : 450 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    const el = card.current!;
    const from = finalRect();
    const target = document.querySelector<HTMLElement>(`[data-slug="${post.slug}"]`)?.getBoundingClientRect() ?? rect;
    const opts = { duration: dur.current, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" as const };
    const a = el.animate([{ ...box(from), transform: "rotateY(180deg)" }, { ...box(target), transform: "rotateY(0deg)" }], opts);
    bg.current!.animate([{ opacity: 1 }, { opacity: 0 }], { ...opts, duration: Math.min(dur.current, 450) });
    a.onfinish = onClose;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onClose, post.slug]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", key);
    document.documentElement.classList.add("modal-open");
    return () => {
      window.removeEventListener("keydown", key);
      document.documentElement.classList.remove("modal-open");
    };
  }, [close]);

  return (
    <div className="pm" role="dialog" aria-modal="true" aria-label={post.title}>
      <div ref={bg} className="pm-bg" onClick={close} />
      <div ref={card} className="pm-card" style={box(rect)}>
        <div className="pm-face pm-front">
          <PostImage index={index} sizes="25vw" />
          <span className="pcard-info">
            <b>{post.title}</b>
          </span>
        </div>
        <article className="pm-face pm-back">
          <div className="pm-img">
            <PostImage index={index} sizes="(max-width: 760px) 100vw, 600px" priority />
          </div>
          <div className="pm-text" data-lenis-prevent>
            <button type="button" className="pm-close" onClick={close} aria-label="Close post" autoFocus>
              <span />
              <span />
            </button>
            <p className="pm-meta">
              <em>{post.category}</em> {post.date} · {post.read} min read
            </p>
            <h2>{post.title}</h2>
            <p className="pm-lead">{post.excerpt}</p>
            {body.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
            <blockquote>“Make the thing quieter, then make it better.”</blockquote>
            <ul className="pm-tags">
              {post.tags.map((t) => (
                <li key={t}>#{t}</li>
              ))}
            </ul>
          </div>
        </article>
      </div>
    </div>
  );
}

const PAGE = 16; // cards added each time the end of the wall comes near

function useColumns() {
  const [n, setN] = useState(4);
  useEffect(() => {
    const set = () => setN(window.innerWidth <= 760 ? 2 : window.innerWidth <= 1100 ? 3 : 4);
    set();
    window.addEventListener("resize", set, { passive: true });
    return () => window.removeEventListener("resize", set);
  }, []);
  return n;
}

export default function PostsBoard() {
  const [opened, setOpened] = useState<Opened | null>(null);
  const [count, setCount] = useState(PAGE);
  const cols = useColumns();
  const end = useRef<HTMLDivElement>(null);
  const total = POSTS.length;

  // this page scrolls natively and drops the page-wide effects: a long wall of photos needs every frame it can get
  useEffect(() => {
    document.documentElement.classList.add("plain");
    return () => document.documentElement.classList.remove("plain");
  }, []);

  // lazy loading: render the next batch only when the end of the wall is a screen or two away
  useEffect(() => {
    const el = end.current;
    if (!el || count >= total) return;
    const io = new IntersectionObserver((e) => e[0].isIntersecting && setCount((c) => Math.min(total, c + PAGE)), { rootMargin: "1800px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [count, total, cols]);

  // fixed columns, each card goes to the shortest one: cards never jump between columns when more are added
  const columns = useMemo(() => {
    const out: { p: Post; i: number }[][] = Array.from({ length: cols }, () => []);
    const hts = new Array(cols).fill(0);
    POSTS.slice(0, count).forEach((p, i) => {
      const c = hts.indexOf(Math.min(...hts));
      out[c].push({ p, i });
      hts[c] += p.h;
    });
    return out;
  }, [cols, count]);

  const open = useCallback((post: Post, el: HTMLElement, index: number) => setOpened({ post, rect: el.getBoundingClientRect(), index }), []);
  const shut = useCallback(() => setOpened(null), []);

  return (
    <>
      <div className="pwall">
        {columns.map((col, c) => (
          <div className="pcol" key={c}>
            {col.map(({ p, i }) => (
              <Card key={p.slug} post={p} index={i} hidden={opened?.post.slug === p.slug} onOpen={open} />
            ))}
          </div>
        ))}
      </div>
      {count < total && <div ref={end} className="pend" aria-hidden="true" />}
      {opened && <Modal opened={opened} onClose={shut} />}
    </>
  );
}
