import type { NextConfig } from "next";

const backendUrl = process.env.BACKEND_URL?.trim().replace(/\/+$/, "");

if (process.env.VERCEL && !backendUrl) {
  throw new Error(
    "BACKEND_URL is required on Vercel so /api/* can proxy to the backend.",
  );
}

const nextConfig: NextConfig = {
  // Tailwind v4 loader for Turbopack (handles @import/@theme/@apply directives).
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Proxy /api/* to the Express backend so the HttpOnly auth cookie stays
  // first-party (avoids cross-site cookie blocking across domains).
  async rewrites() {
    if (!backendUrl) return [];
    return [{ source: "/api/:path*", destination: `${backendUrl}/api/:path*` }];
  },
};

export default nextConfig;
