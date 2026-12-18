import Link from "next/link";
import Navbar from "@/components/navbar";
import "./page-stub.css";

/** A simple page for a section that is not written yet: same look as the site, a clear way back. */
export default function PageStub({ eyebrow, title, text }: { eyebrow: string; title: string; text: string }) {
  return (
    <main>
      <Navbar />
      <section className="stub" data-theme="dark">
        <div className="stub-inner">
          <p className="stub-eyebrow">{eyebrow}</p>
          <h1>{title}</h1>
          <p className="stub-text">{text}</p>
          <Link className="stub-back" href="/">
            <i aria-hidden="true">←</i> Back home
          </Link>
        </div>
      </section>
    </main>
  );
}
