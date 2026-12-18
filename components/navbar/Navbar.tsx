"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { NAV_LINKS, SITE } from "@/content/site";
import { withBase } from "@/lib/base";
import { onResize, onScroll, pageTop } from "@/lib/scroll";
import "./navbar.css";

/** The bar floats over every section, so its colour follows whichever section is under it (each section says `data-theme="dark"` or `"light"`). */
export default function Navbar() {
  const bar = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const home = usePathname() === "/";
  // section links ("#contact") work from every page: off the home page they go via "/"
  const href = (h: string) => (h.startsWith("#") ? (home ? h : withBase(`/${h}`)) : withBase(h));

  useEffect(() => {
    const el = bar.current;
    if (!el) return;
    let spans: { top: number; bottom: number; theme: string }[] = [];
    let theme = "";

    const measure = () => {
      spans = [...document.querySelectorAll<HTMLElement>("section[data-theme]")].map((s) => {
        const top = pageTop(s);
        return { top, bottom: top + s.offsetHeight, theme: s.dataset.theme ?? "dark" };
      });
    };
    const paint = (y: number) => {
      const probe = y + el.offsetHeight / 2;
      const next = spans.find((s) => probe >= s.top && probe < s.bottom)?.theme ?? "dark";
      if (next !== theme) {
        theme = next;
        el.dataset.theme = next === "light" ? "light" : "dark";
      }
    };

    measure();
    const offScroll = onScroll(paint);
    const offResize = onResize(measure);
    const ro = new ResizeObserver(measure); // fonts and images can change the page height after load
    ro.observe(document.body);
    return () => {
      offScroll();
      offResize();
      ro.disconnect();
    };
  }, []);

  // the phone menu: locks the page behind it, closes on Escape or when the screen grows past the phone layout
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    root.classList.add("menu-open");
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const mq = window.matchMedia("(min-width: 761px)");
    const onMq = () => mq.matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    mq.addEventListener("change", onMq);
    return () => {
      root.classList.remove("menu-open");
      window.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onMq);
    };
  }, [open]);

  return (
    <header className={`nav${open ? " is-open" : ""}`} ref={bar} data-theme="dark">
      <a className="nav-name" href={href("#top")} onClick={() => setOpen(false)}>
        {SITE.name}
      </a>
      <nav className="nav-links" aria-label="Main">
        {NAV_LINKS.map((l) => (
          <a key={l.href} href={href(l.href)}>
            {l.label}
          </a>
        ))}
      </nav>

      <button
        type="button"
        className="nav-toggle"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls="nav-menu"
        onClick={() => setOpen((v) => !v)}
      >
        <span />
        <span />
      </button>

      <div id="nav-menu" className="nav-menu" aria-hidden={!open} inert={!open} data-lenis-prevent>
        <ul>
          {NAV_LINKS.map((l, i) => (
            <li key={l.href} style={{ "--i": i } as React.CSSProperties}>
              <a href={href(l.href)} onClick={() => setOpen(false)}>
                <span className="nav-menu-n">{String(i + 1).padStart(2, "0")}</span>
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <p className="nav-menu-foot">{SITE.name}</p>
      </div>
    </header>
  );
}
