import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'media.valorant-api.com' },
      { protocol: 'https', hostname: 'valorant-api.com' },
      { protocol: 'https', hostname: 'titles.trackercdn.com' },
      { protocol: 'https', hostname: 'api.henrikdev.xyz' },
    ],
  },
  serverExternalPackages: ['@prisma/client', 'prisma'],
};

export default nextConfig;
