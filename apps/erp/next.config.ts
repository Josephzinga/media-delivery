import type { NextConfig } from 'next';

const apiInternalUrl = new URL(process.env.API_INTERNAL_URL ?? 'http://localhost:4000/api');
const apiBasePath = apiInternalUrl.pathname.replace(/\/$/, '');

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  async rewrites() {
    return {
      // `fallback` laisse les futurs Route Handlers Next (/api/*) prioritaires,
      // y compris les routes dynamiques, avant le relais vers Nest.
      fallback: [
        {
          source: '/media/:path*',
          destination: `${apiInternalUrl.origin}${apiBasePath}/media/:path*`,
        },
        {
          source: '/api/:path*',
          destination: `${apiInternalUrl.origin}${apiBasePath}/:path*`,
        },
      ],
    };
  },
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;
