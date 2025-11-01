import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // ✅ Only domain names, no protocol or path
    domains: ["imgbb.com", "asiat-shirt.com", "m.media-amazon.com", "www.thejacketmaker.sg", "i.ibb.co"],
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
};

export default nextConfig;
