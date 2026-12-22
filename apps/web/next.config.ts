import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  distDir: process.env.NEXT_DIST_DIR ?? '.next',
  compiler: { styledComponents: true },
  reactStrictMode: true,
  transpilePackages: [
    '@bindercraft/contracts',
    '@bindercraft/domain',
    '@bindercraft/geometry',
    '@bindercraft/print',
    '@bindercraft/shared',
  ],
};

export default nextConfig;
