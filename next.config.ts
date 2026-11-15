import type { NextConfig } from "next";
import createMDX from "@next/mdx";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Articles in content/ can be .mdx or .tsx; only `src/app` routes are pages.
  pageExtensions: ["ts", "tsx", "mdx"],
  // content/*.json is read with fs when cached pages revalidate on the server.
  outputFileTracingIncludes: {
    "/**": ["./content/**/*.json"],
  },
  experimental: {
    // In the Docker app container the persistent dev cache can serve a stale globals.css
    // after restarts (docker-compose.yml sets NEXT_DEV_FS_CACHE=0). On your machine it stays on.
    turbopackFileSystemCacheForDev: process.env.NEXT_DEV_FS_CACHE !== "0",
  },
  images: {
    remotePatterns: [
      // Google profile photos (from Supabase auth metadata)
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
    ],
  },
  turbopack: {
    rules: {
      // Only the global stylesheet goes through Tailwind. A "*.css" glob would also
      // catch *.module.css and turn CSS modules into plain CSS (empty class maps).
      "globals.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

const withMDX = createMDX({
  options: {
    // Turbopack needs plugins referenced by package name (serializable options).
    remarkPlugins: ["remark-gfm"],
  },
});

export default withMDX(nextConfig);
