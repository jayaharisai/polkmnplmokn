import type { NextConfig } from "next";

// GitHub Pages is static hosting: the pipeline sets GITHUB_PAGES=true to build plain files that live under /<repo-name>/
const pages = process.env.GITHUB_PAGES === "true";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || undefined;

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  distDir: process.env.NEXT_DIST_DIR || ".next", // lets a test build run beside the dev server
  devIndicators: false, // no framework badge on the page
  allowedDevOrigins: ["192.168.1.54", "192.168.*.*"], // lets a phone or tablet on the same Wi-Fi open the dev server
  // these two are not yet supported together with a static export, so the Pages build leaves them off
  cacheComponents: !pages,
  partialPrefetching: !pages,
  poweredByHeader: false,
  images: { deviceSizes: [480, 640, 828, 1080, 1440, 1920], imageSizes: [96, 160, 256, 384] },
  ...(pages
    ? { output: "export", trailingSlash: true, basePath } // static files: no server, so no response headers
    : { headers: async () => [{ source: "/(.*)", headers: securityHeaders }] }),
};

export default nextConfig;
