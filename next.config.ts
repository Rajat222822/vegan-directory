import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // We use the classic ISR caching model (export const revalidate = ...)
  // instead of Cache Components, to keep the first draft simple.
  cacheComponents: false,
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
