import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Le immagini delle attività arrivano via server action (il browser le riduce a ~1600px).
  experimental: { serverActions: { bodySizeLimit: "5mb" } },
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
