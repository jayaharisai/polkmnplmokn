import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  distDir: process.env.NEXT_DIST_DIR || ".next", // lets a test build run beside the dev server
  devIndicators: false, // no framework badge on the page
  allowedDevOrigins: ["192.168.1.54", "192.168.*.*"], // lets a phone or tablet on the same Wi-Fi open the dev server
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  images: { deviceSizes: [480, 640, 828, 1080, 1440, 1920], imageSizes: [96, 160, 256, 384] },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
