import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/components/navbar";
import { NoteNav, NoteSide, PlainMode } from "@/components/notes/NoteNav";
import { BODY } from "@/content/posts";
import { ALL_NOTES, sectionsFor } from "@/content/notes";
import "@/components/notes/notes.css";
import "@/components/notes/note-page.css";

export function generateStaticParams() {
  return ALL_NOTES.map((n) => ({ id: n.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/notes/[id]">): Promise<Metadata> {
  const { id } = await params;
  const n = ALL_NOTES.find((x) => x.id === id);
  return n ? { title: `${n.title} · Notes`, description: n.summary } : {};
}

/** the page frame is the same for every note, so it is prerendered once and shared by every link; only the note itself streams in */
export default function Page({ params }: PageProps<"/notes/[id]">) {
  return (
    <main>
      <Navbar />
      <section className="notes np" data-theme="dark">
        <PlainMode />
        <Suspense fallback={<div className="np-grid" aria-busy="true" />}>
          <NoteBody params={params} />
        </Suspense>
      </section>
    </main>
  );
}

async function NoteBody({
  params,
}: {
  params: PageProps<"/notes/[id]">["params"];
}) {
  const { id } = await params;
  const at = ALL_NOTES.findIndex((n) => n.id === id);
  if (at < 0) notFound();
  const note = ALL_NOTES[at];
  const sections = sectionsFor(note, BODY);
  const prev = ALL_NOTES[at - 1];
  const next = ALL_NOTES[at + 1];

  return (
    <div className="np-grid">
      <NoteNav current={note.id} />

      <article className="np-main">
        <p className="np-crumb">
          <Link href="/notes">Notes</Link> / {note.track} / step {note.pos} of{" "}
          {note.of}
        </p>
        <h1>{note.title}</h1>
        <p className="np-meta">
          {note.level} · {note.min} min read
        </p>

        {sections.map((s) => (
          <section key={s.id} id={s.id} className="np-sec">
            <h2>{s.title}</h2>
            {s.lead && <p className="np-lead">{s.lead}</p>}
            {s.paras?.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
            {s.list && (
              <ul>
                {s.list.map((l) => (
                  <li key={l.text}>
                    {l.label && <b>{l.label}: </b>}
                    <a href={`#${s.id}`}>{l.text}</a>
                  </li>
                ))}
              </ul>
            )}
            {s.code && (
              <pre aria-label={`${s.code.lang} example`}>
                <code>{s.code.text}</code>
              </pre>
            )}
            {s.callout && <p className="np-callout">{s.callout}</p>}
          </section>
        ))}

        <nav className="np-pager" aria-label="Previous and next note">
          {prev ? (
            <Link href={`/notes/${prev.id}`}>
              <small>← Previous</small>
              <b>{prev.title}</b>
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link href={`/notes/${next.id}`} className="r">
              <small>Next →</small>
              <b>{next.title}</b>
            </Link>
          )}
        </nav>
      </article>

      <NoteSide
        sections={sections.map((s) => ({ id: s.id, title: s.title }))}
        next={next && { id: next.id, title: next.title, min: next.min }}
      />
    </div>
  );
}
