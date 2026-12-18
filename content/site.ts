/** the words and links of the site, in one place */

export const SITE = {
  name: "Tothala Jayaharisai",
  title: "Tothala Jayaharisai · Product designer",
  description: "Portfolio of Tothala Jayaharisai: designing products used by millions. Selected work, experiments and notes.",
  eyebrow: "Portfolio · 2026",
  tagline: "Selected work, experiments and notes.",
  copyright: "© 2026 Tothala Jayaharisai",
} as const;

export const NAV_LINKS = [
  { href: "#projects", label: "Work" },
  { href: "#learning", label: "About" },
  { href: "/posts", label: "Posts" },
  { href: "/notes", label: "Notes" },
  { href: "/ideas", label: "Ideas" },
  { href: "#contact", label: "Contact" },
] as const;
