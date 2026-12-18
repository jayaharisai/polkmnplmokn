"use client";

import { useEffect, useState } from "react";
import { useSaved } from "@/lib/saved";

/** keeps this page on native scrolling and drops the page-wide effects, like the other reading pages */
export function PlainMode() {
  useEffect(() => {
    document.documentElement.classList.add("plain");
    return () => document.documentElement.classList.remove("plain");
  }, []);
  return null;
}

const fmt = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1).replace(".0", "")}K` : `${n}`);

/** pills with a follow toggle, like the topic row of a long read */
export function TopicPills({ labels }: { labels: string[] }) {
  const [on, setOn] = useState<Set<string>>(new Set([labels[0]]));
  const flip = (l: string) =>
    setOn((c) => {
      const s = new Set(c);
      if (s.has(l)) s.delete(l);
      else s.add(l);
      return s;
    });
  return (
    <ul className="ar-pills">
      {labels.map((l) => (
        <li key={l}>
          <span>{l}</span>
          <button type="button" aria-pressed={on.has(l)} aria-label={`${on.has(l) ? "Unfollow" : "Follow"} ${l}`} onClick={() => flip(l)}>
            {on.has(l) ? "✓" : "+"}
          </button>
        </li>
      ))}
    </ul>
  );
}

export function FollowButton() {
  const [on, setOn] = useState(false);
  return (
    <button type="button" className={on ? "ar-follow on" : "ar-follow"} aria-pressed={on} onClick={() => setOn(!on)}>
      {on ? "Following" : "Follow"}
    </button>
  );
}

/** like, comments, bookmark and share */
export function ActionBar({ id, title, likes, comments }: { id: string; title: string; likes: number; comments: number }) {
  const [liked, setLiked] = useState(false);
  const [note, setNote] = useState("");
  const { saved, toggle } = useSaved();
  const isSaved = saved.has(id);

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title, url });
      else {
        await navigator.clipboard.writeText(url);
        setNote("Link copied");
        setTimeout(() => setNote(""), 1800);
      }
    } catch {}
  };

  return (
    <div className="ar-bar">
      <button type="button" className={liked ? "on" : ""} aria-pressed={liked} onClick={() => setLiked(!liked)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" /></svg>
        {fmt(likes + (liked ? 1 : 0))}
      </button>
      <a href="#responses">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4V5Z" /></svg>
        {comments}
      </a>
      <span className="grow" />
      {note && <em role="status">{note}</em>}
      <button type="button" className={isSaved ? "on" : ""} aria-pressed={isSaved} aria-label={isSaved ? "Remove bookmark" : "Save idea"} onClick={() => toggle(id)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12v17l-6-4-6 4V4Z" /></svg>
      </button>
      <button type="button" aria-label="Share" onClick={share}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4m0 0L8 8m4-4 4 4M5 12v7h14v-7" /></svg>
      </button>
    </div>
  );
}
