import type { NextConfig } from "next";

// Where the Go API listens. Web and API must look like one origin so the
// session cookie stays simple, so /api/* is proxied instead of called
// cross-origin. See docs/ARCHITECTURE.md section 5.
const apiOrigin = process.env.API_ORIGIN ?? "http://localhost:8081";

const nextConfig: NextConfig = {
  // Only for frontend/Dockerfile. `next start`, which the checks use, does not
  // work with it.
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
  poweredByHeader: false,
  images: {
    // AVIF first, WebP behind it (docs/DESIGN.md section 6). Next only offers
    // WebP by default; the order here is the order it tries against Accept.
    formats: ["image/avif", "image/webp"],
    // Profile pictures come back from Google sign-in on this host. Without an
    // entry here next/image refuses the URL at runtime, not at build time.
    remotePatterns: [
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
    ],
  },
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${apiOrigin}/api/:path*` }];
  },
  // The Next.js badge in the corner. Build and runtime errors still show.
  devIndicators: false,
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
