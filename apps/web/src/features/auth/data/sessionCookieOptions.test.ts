import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const readOptions = async () =>
  (await import('./sessionCookieOptions')).sessionCookieOptions;

beforeEach(() => vi.resetModules());
afterEach(() => vi.unstubAllEnvs());

describe('sessionCookieOptions', () => {
  it.each([
    ['production', true],
    ['development', false],
  ])('sends the session only over HTTPS in %s: %s', async (environment, secure) => {
    vi.stubEnv('NODE_ENV', environment);

    expect(await readOptions()).toEqual({ secure });
  });
});
