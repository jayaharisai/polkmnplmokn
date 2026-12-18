"use client";

import { useState, type FormEvent } from "react";
import { SITE } from "@/content/site";
import { withBase } from "@/lib/base";
import "./contact.css";

type State = { status: "idle" | "sending" | "done" | "error"; text: string };
const IDLE: State = { status: "idle", text: "" };

/** the form posts to this site's own API, or to a form service when NEXT_PUBLIC_CONTACT_ENDPOINT is set (needed on static hosting such as GitHub Pages) */
const ENDPOINT = process.env.NEXT_PUBLIC_CONTACT_ENDPOINT || withBase("/api/contact");

async function send(body: Record<string, string>): Promise<State> {
  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) return { status: "error", text: data.error ?? "Something went wrong. Please try again." };
    return { status: "done", text: "" };
  } catch {
    return { status: "error", text: "Couldn't reach the server. Please try again." };
  }
}

/** one form: collects the named fields, posts them with `kind`, clears the form on success */
function useForm(kind: "message" | "subscribe", fields: string[]) {
  const [state, setState] = useState<State>(IDLE);
  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setState({ status: "sending", text: "" });
    const body: Record<string, string> = { kind };
    for (const f of [...fields, "website"]) body[f] = String(data.get(f) ?? "");
    const r = await send(body);
    if (r.status === "done") form.reset();
    setState(r);
  };
  return { state, onSubmit, sending: state.status === "sending" };
}

// hidden spam trap: people never see or fill it, bots do (the API drops any message that has it)
const Honeypot = () => (
  <input
    name="website"
    type="text"
    tabIndex={-1}
    autoComplete="off"
    aria-hidden="true"
    style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }}
  />
);

/** Last section: send me a message, or subscribe to get new posts and white papers by email. */
export default function Contact() {
  const msg = useForm("message", ["name", "email", "message"]);
  const sub = useForm("subscribe", ["email"]);

  return (
    <section className="contact" id="contact" data-theme="light" aria-labelledby="contact-title">
      <div className="contact-inner">
        <header className="contact-head">
          <p className="contact-eyebrow">Contact</p>
          <h2 id="contact-title">
            Let&rsquo;s build something <em>together.</em>
          </h2>
          <p>Send me a note about a project, or subscribe and I&rsquo;ll email you whenever I publish a new post or white paper.</p>
        </header>

        <div className="contact-grid">
          <form className="panel panel-msg" onSubmit={msg.onSubmit}>
            <h3>Send a message</h3>
            <label className="field">
              <span>Name</span>
              <input name="name" type="text" autoComplete="name" required maxLength={120} placeholder="Your name" />
            </label>
            <label className="field">
              <span>Email</span>
              <input name="email" type="email" autoComplete="email" required maxLength={200} placeholder="you@example.com" />
            </label>
            <label className="field">
              <span>Message</span>
              <textarea name="message" required minLength={10} maxLength={4000} rows={5} placeholder="Tell me about your project…" />
            </label>
            <Honeypot />
            <div className="panel-foot">
              <button className="btn btn-dark" type="submit" disabled={msg.sending}>
                {msg.sending ? "Sending…" : "Send message"}
                <i aria-hidden="true">→</i>
              </button>
              <p className={`note ${msg.state.status}`} role="status" aria-live="polite">
                {msg.state.status === "done" ? "Thanks! Your message is on its way. I'll reply soon." : msg.state.text}
              </p>
            </div>
          </form>

          <form className="panel panel-sub" onSubmit={sub.onSubmit}>
            <p className="tag">Newsletter</p>
            <h3>Get new posts and white papers in your inbox.</h3>
            <p className="sub-copy">No spam. Just the things I publish, the day I publish them. Unsubscribe any time.</p>
            <div className="sub-row">
              <input name="email" type="email" autoComplete="email" required maxLength={200} placeholder="you@example.com" aria-label="Email address" />
              <button className="btn btn-orange" type="submit" disabled={sub.sending}>
                {sub.sending ? "Joining…" : "Subscribe"}
              </button>
            </div>
            <Honeypot />
            <p className={`note ${sub.state.status}`} role="status" aria-live="polite">
              {sub.state.status === "done" ? "You're in! Watch your inbox for the next post." : sub.state.text}
            </p>
          </form>
        </div>

        <footer className="contact-foot">
          <span>{SITE.copyright}</span>
          <a href="#top" data-hand>
            Back to top ↑
          </a>
        </footer>
      </div>
    </section>
  );
}
