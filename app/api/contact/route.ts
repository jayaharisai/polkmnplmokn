import { appendFile, mkdir, readFile } from "node:fs/promises";
import path from "node:path";

/*
 * Handles the contact form and the newsletter sign-up.
 *
 * Email goes out through Resend (https://resend.com) when these are set in .env.local:
 *   RESEND_API_KEY   your Resend API key
 *   CONTACT_TO       the address messages and sign-up alerts are sent to (your inbox)
 *   CONTACT_FROM     optional sender, e.g. "Portfolio <hello@yourdomain.com>" (needs a verified domain)
 * Subscribers are also saved to .data/subscribers.jsonl.
 */

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const hits = new Map<string, number[]>();

const clean = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 6; // at most 6 sends per 10 minutes from one address
}

async function mail(subject: string, html: string, replyTo?: string) {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO;
  if (!key || !to) return false;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM ?? "Portfolio <onboarding@resend.dev>",
      to: [to],
      subject,
      html,
      ...(replyTo ? { reply_to: replyTo } : {}),
    }),
  });
  if (!res.ok) throw new Error(`mail provider answered ${res.status}`);
  return true;
}

const MAX_BODY = 16_000; // bytes: far more than any real message

/** browsers always send Origin on a cross-site POST: refuse it unless it is this site */
function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true; // same-origin form posts from some browsers, and tools like curl
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return Response.json({ error: "Forbidden." }, { status: 403 });
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY) return Response.json({ error: "Message too large." }, { status: 413 });
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (limited(ip)) return Response.json({ error: "Too many tries. Please wait a few minutes." }, { status: 429 });

  let body: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY) return Response.json({ error: "Message too large." }, { status: 413 });
    body = JSON.parse(raw);
  } catch {
    return Response.json({ error: "Bad request." }, { status: 400 });
  }
  if (clean(body.website, 50)) return Response.json({ ok: true }); // a bot filled the hidden field: pretend it worked

  const email = clean(body.email, 200).toLowerCase();
  if (!EMAIL.test(email)) return Response.json({ error: "Please enter a valid email address." }, { status: 400 });

  const configured = !!(process.env.RESEND_API_KEY && process.env.CONTACT_TO);
  if (!configured && process.env.NODE_ENV === "production")
    return Response.json({ error: "Email isn't set up on the server yet." }, { status: 503 });

  try {
    if (body.kind === "subscribe") {
      const file = path.join(process.cwd(), ".data", "subscribers.jsonl");
      await mkdir(path.dirname(file), { recursive: true });
      const known = await readFile(file, "utf8").catch(() => "");
      if (!known.includes(JSON.stringify(email))) await appendFile(file, JSON.stringify({ email, at: new Date().toISOString() }) + "\n");
      if (configured) await mail("New subscriber", `<p><b>${esc(email)}</b> subscribed to your posts and white papers.</p>`);
      else console.log(`[contact] (email not configured) new subscriber: ${email}`);
      return Response.json({ ok: true });
    }

    const name = clean(body.name, 120);
    const message = clean(body.message, 4000);
    if (!name) return Response.json({ error: "Please enter your name." }, { status: 400 });
    if (message.length < 10) return Response.json({ error: "Please write a little more in your message." }, { status: 400 });

    if (configured)
      await mail(
        `Portfolio message from ${name}`,
        `<p><b>${esc(name)}</b> &lt;${esc(email)}&gt;</p><p style="white-space:pre-wrap">${esc(message)}</p>`,
        email,
      );
    else console.log(`[contact] (email not configured) message from ${name} <${email}>:\n${message}`);
    return Response.json({ ok: true });
  } catch (err) {
    console.error("[contact]", err);
    return Response.json({ error: "Couldn't send right now. Please try again later." }, { status: 502 });
  }
}
