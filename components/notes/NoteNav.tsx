"use client";

import Link from "next/link";
import { useEffect } from "react";
import { ALL_NOTES, TRACKS } from "@/content/notes";

/** left column: every track as a list that opens, the current note marked, read notes ticked */
export function NoteNav({ current }: { current: string }) {
  const here = ALL_NOTES.find((n) => n.id === current);
  return (
    <nav className="nn" aria-label="All notes">
      <Link className="nn-all" href="/notes">← All notes</Link>
      {TRACKS.map((t) => {
        return (
          <details key={t.id} open={t.id === here?.trackId}>
            <summary>
              <span>{t.title}</span>
              <small>{t.notes.length}</small>
            </summary>
            <ul>
              {t.notes.map((n) => (
                <li key={n.id}>
                  <Link href={`/notes/${n.id}`} aria-current={n.id === current ? "page" : undefined}>
                    {n.title}
                  </Link>
                </li>
              ))}
            </ul>
          </details>
        );
      })}
    </nav>
  );
}

/** keeps this page on native scrolling and drops the page-wide effects */
export function PlainMode() {
  useEffect(() => {
    document.documentElement.classList.add("plain");
    return () => document.documentElement.classList.remove("plain");
  }, []);
  return null;
}

/** right column: progress, mark as done and the next note */
export function NoteSide({ sections, next }: { sections: { id: string; title: string }[]; next?: { id: string; title: string; min: number } }) {
  return (
    <aside className="ns" aria-label="On this note">
      <div className="ns-box">
        <h2>On this page</h2>
        <ul>
          {sections.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`}>{s.title}</a>
            </li>
          ))}
        </ul>
      </div>
      {next && (
        <Link className="ns-box ns-next" href={`/notes/${next.id}`}>
          <h2>Up next</h2>
          <b>{next.title}</b>
          <small>{next.min} min read →</small>
        </Link>
      )}
    </aside>
  );
}
