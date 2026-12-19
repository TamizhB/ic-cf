import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // We serve our own pre-optimised WebP images, so the Next image
  // optimiser is not used. This keeps the runtime dependency-free.
  images: { unoptimized: true },
  // Produce a self-contained server build for a tiny Docker image.
  output: "standalone",
  async headers() {
    return [
      {
        source: "/uploads/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
    ];
  },
};

export default nextConfig;
