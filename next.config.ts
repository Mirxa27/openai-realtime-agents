import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: process.env.BUILD_TARGET === 'mobile' ? 'export' : undefined,
  images: {
    unoptimized: process.env.BUILD_TARGET === 'mobile',
  },
  // For Capacitor compatibility
  assetPrefix: process.env.BUILD_TARGET === 'mobile' ? '.' : undefined,
  trailingSlash: process.env.BUILD_TARGET === 'mobile' ? true : undefined,
};

export default nextConfig;
