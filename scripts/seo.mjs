// Writes robots.txt and sitemap.xml into a static export, from the pages that were actually built.
// usage: node scripts/seo.mjs out https://owner.github.io/repo
import { readdirSync, statSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const [dir = "out", site = ""] = process.argv.slice(2);
if (!site) throw new Error("pass the public address of the site as the second argument");
const root = site.replace(/\/$/, "");

const urls = [];
(function walk(rel) {
  const here = join(dir, rel);
  if (existsSync(join(here, "index.html")) && !rel.startsWith("_") && rel !== "404") urls.push(rel ? `/${rel}/` : "/");
  for (const name of readdirSync(here)) {
    if (name.startsWith("_") || name.startsWith(".")) continue;
    const child = join(rel, name);
    if (statSync(join(dir, child)).isDirectory()) walk(child);
  }
})("");

urls.sort();
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${root}${u}</loc></url>`).join("\n")}\n</urlset>\n`;
writeFileSync(join(dir, "sitemap.xml"), xml);
writeFileSync(join(dir, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${root}/sitemap.xml\n`);
console.log(`sitemap: ${urls.length} pages`);
