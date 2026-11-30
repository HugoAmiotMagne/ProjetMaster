import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Les paquets du monorepo sont consommés directement en TypeScript.
  transpilePackages: ['@fitfridge/api-client', '@fitfridge/shared-types'],
  images: {
    remotePatterns: [{ protocol: 'https', hostname: 'images.openfoodfacts.org' }],
  },
};

export default nextConfig;
