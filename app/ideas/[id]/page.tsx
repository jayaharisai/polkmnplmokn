import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/components/navbar";
import PostImage from "@/components/posts/PostImage";
import {
  ActionBar,
  FollowButton,
  PlainMode,
  TopicPills,
} from "@/components/ideas/IdeaTools";
import { BODY } from "@/content/posts";
import { IDEAS, articleFor, labelsFor } from "@/content/ideas";
import "@/components/ideas/ideas.css";
import "@/components/ideas/article.css";

export function generateStaticParams() {
  return IDEAS.map((i) => ({ id: i.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/ideas/[id]">): Promise<Metadata> {
  const { id } = await params;
  const idea = IDEAS.find((i) => i.id === id);
  return idea
    ? { title: `${idea.title} · Ideas`, description: idea.excerpt }
    : {};
}

/** the page frame is the same for every idea, so it is prerendered once and shared by every link; only the article streams in */
export default function Page({ params }: PageProps<"/ideas/[id]">) {
  return (
    <main>
      <Navbar />
      <section className="ideas article" data-theme="dark">
        <PlainMode />
        <Suspense fallback={<div className="ar" aria-busy="true" />}>
          <IdeaBody params={params} />
        </Suspense>
      </section>
    </main>
  );
}

async function IdeaBody({
  params,
}: {
  params: PageProps<"/ideas/[id]">["params"];
}) {
  const { id } = await params;
  const at = IDEAS.findIndex((i) => i.id === id);
  if (at < 0) notFound();
  const idea = IDEAS[at];
  const blocks = articleFor(idea, BODY, at);
  const more = [1, 2, 3].map((n) => IDEAS[(at + n) % IDEAS.length]);

  return (
    <>
      <article className="ar">
        <Link className="ar-back" href="/ideas">
          <i aria-hidden="true">←</i> All ideas
        </Link>
        <TopicPills labels={labelsFor(idea)} />
        <h1>{idea.title}</h1>
        <div className="ar-by">
          <span className="ar-ava" aria-hidden="true">
            TJ
          </span>
          <b>Tothala Jayaharisai</b>
          <FollowButton />
          <span className="ar-when">
            {idea.read} min read · {idea.date}, 2026
          </span>
        </div>
        <ActionBar
          id={idea.id}
          title={idea.title}
          likes={idea.likes}
          comments={idea.comments}
        />

        <div className="ar-text">
          {blocks.map((b, i) =>
            b.t === "p" ? (
              <p key={i} className={i === 0 ? "lead" : undefined}>
                {i === 0 ? <mark>{b.text}</mark> : b.text}
              </p>
            ) : b.t === "h2" ? (
              <h2 key={i}>{b.text}</h2>
            ) : b.t === "quote" ? (
              <blockquote key={i}>{b.text}</blockquote>
            ) : (
              <figure key={i}>
                <PostImage
                  index={at + 5}
                  sizes="(max-width: 900px) 100vw, 860px"
                  priority
                />
              </figure>
            ),
          )}
        </div>

        <footer className="ar-end" id="responses">
          <span className={`st ${idea.status.toLowerCase()}`}>
            {idea.status}
          </span>
          <span>{idea.topic}</span>
        </footer>
      </article>

      <aside className="ar-more" aria-label="More ideas">
        <h2>More ideas</h2>
        <ul>
          {more.map((m) => (
            <li key={m.id}>
              <Link href={`/ideas/${m.id}`}>
                <b>{m.title}</b>
                <small>
                  {m.topic} · {m.date} · {m.read} min read
                </small>
              </Link>
            </li>
          ))}
        </ul>
      </aside>
    </>
  );
}
