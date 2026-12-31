import type { NextConfig } from 'next';

import { getSupabaseConfig } from './src/features/auth/data/getSupabaseConfig';

const securityHeaders = [
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), geolocation=(), microphone=()' },
  { key: 'Referrer-Policy', value: 'same-origin' },
  { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
];

const nextConfig: NextConfig = {
  distDir: process.env.NEXT_DIST_DIR ?? '.next',
  compiler: { styledComponents: true },
  headers: async () => [{ headers: securityHeaders, source: '/:path*' }],
  poweredByHeader: false,
  redirects: async () => [{ destination: '/', permanent: false, source: '/beta' }],
  reactStrictMode: true,
  transpilePackages: [
    '@bindercraft/contracts',
    '@bindercraft/domain',
    '@bindercraft/geometry',
    '@bindercraft/images',
    '@bindercraft/print',
    '@bindercraft/shared',
  ],
};

// Public settings are fixed at build time. Generating types does not need them.
if (process.argv.includes('build')) getSupabaseConfig();

export default nextConfig;
