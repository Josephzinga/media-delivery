import type { NextConfig } from 'next';

const apiInternalUrl = new URL(
  process.env.API_INTERNAL_URL ?? 'http://localhost:4000/api',
);
const apiBasePath = apiInternalUrl.pathname.replace(/\/$/, '');

const nextConfig: NextConfig = {
  images: {
    // Ajuster en prod : hostname du bucket MinIO / CDN
    remotePatterns: [
      { protocol: 'http', hostname: 'localhost' },
      { protocol: 'https', hostname: '**' },
    ],
    formats: ['image/avif', 'image/webp'],
  },
  async rewrites() {
    return [
      {
        source: '/media/:path*',
        destination: `${apiInternalUrl.origin}${apiBasePath}/media/:path*`,
      },
    ];
  },
  // output: 'standalone', // activer pour Docker sur le VPS
};

export default nextConfig;
