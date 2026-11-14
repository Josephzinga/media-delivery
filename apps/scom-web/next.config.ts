import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    // Ajuster en prod : hostname du bucket MinIO / CDN
    remotePatterns: [
      { protocol: 'http', hostname: 'localhost' },
      { protocol: 'https', hostname: '**' },
    ],
    formats: ['image/avif', 'image/webp'],
  },
  // output: 'standalone', // activer pour Docker sur le VPS
};

export default nextConfig;
