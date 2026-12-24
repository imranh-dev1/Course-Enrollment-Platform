import type { NextConfig } from "next";

const backendUrl = process.env.BACKEND_URL;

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
  // In production, set NEXT_PUBLIC_API_URL="/api" and BACKEND_URL="https://<backend-host>".
  // Next.js proxies /api/* to Express so the HttpOnly auth cookie stays first-party
  // (avoids cross-site cookie blocking when frontend and backend use different domains).
  async rewrites() {
    if (!backendUrl) return [];
    return [{ source: "/api/:path*", destination: `${backendUrl}/api/:path*` }];
  },
};

export default nextConfig;
