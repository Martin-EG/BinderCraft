import { describe, expect, it } from 'vitest';

import { createContentPolicy } from './createContentPolicy';

const input = {
  isDevelopment: false,
  nonce: 'abc',
  storageUrl: 'https://project.supabase.co/path',
};

describe('createContentPolicy', () => {
  it('allows only marked scripts and known services', () => {
    const policy = createContentPolicy(input).split('; ');

    expect(policy).toContain("script-src 'self' 'nonce-abc' 'strict-dynamic'");
    expect(policy).toContain(
      "connect-src 'self' https://project.supabase.co https://api.tcgdex.net",
    );
    expect(policy).toContain("frame-ancestors 'none'");
  });

  it('allows eval only in development', () => {
    expect(createContentPolicy(input)).not.toContain('unsafe-eval');
    expect(createContentPolicy({ ...input, isDevelopment: true })).toContain(
      "'unsafe-eval'",
    );
  });
});
