import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  compiler: { styledComponents: true },
  reactStrictMode: true,
  transpilePackages: [
    '@bindercraft/contracts',
    '@bindercraft/domain',
    '@bindercraft/geometry',
    '@bindercraft/shared',
  ],
};

export default nextConfig;
