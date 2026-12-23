import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // AGENTS.md ditulis tim. Tanpa dua baris ini, next dev menambahkan blok berbahasa Inggris setiap kali dijalankan.
  agentRules: false,
  experimental: { agentUpgrade: false },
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
