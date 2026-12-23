import type { NextConfig } from 'next';
import { PHASE_PRODUCTION_BUILD } from 'next/constants';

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
  reactStrictMode: true,
  transpilePackages: [
    '@bindercraft/contracts',
    '@bindercraft/domain',
    '@bindercraft/geometry',
    '@bindercraft/print',
    '@bindercraft/shared',
  ],
};

export default function createConfig(phase: string): NextConfig {
  // Public settings are fixed at build time, so a build without them never works.
  if (phase === PHASE_PRODUCTION_BUILD) getSupabaseConfig();
  return nextConfig;
}
