/**
 * Where the site lives. Empty on a normal server or a custom domain, "/repo-name" on GitHub Pages
 * (set by the pipeline through NEXT_PUBLIC_BASE_PATH). Plain <a> tags need it; next/link and next/image add it themselves.
 */
export const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const withBase = (path: string) => `${BASE}${path}`;
