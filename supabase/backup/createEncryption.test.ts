import { generateIdentity, identityToRecipient } from 'age-encryption';
import { describe, expect, it } from 'vitest';

import { createOpen, createSeal, readIdentity } from './createEncryption';
import { toBytes } from './testing/createFakeSources';

describe('createEncryption', () => {
  it('seals with the public key and opens with the secret key', async () => {
    const identity = await generateIdentity();
    const seal = createSeal(await identityToRecipient(identity));
    const sealed = await seal(toBytes('private rows'));

    expect(Buffer.from(sealed).includes('private rows')).toBe(false);
    await expect(createOpen(identity)(sealed)).resolves.toEqual(toBytes('private rows'));
  });

  it('does not open with another key', async () => {
    const seal = createSeal(await identityToRecipient(await generateIdentity()));
    const open = createOpen(await generateIdentity());

    await expect(open(await seal(toBytes('x')))).rejects.toThrow();
  });

  it('reads the key from an age-keygen file', () => {
    const file = '# created: today\n# public key: age1x\nAGE-SECRET-KEY-1ABC\n';

    expect(readIdentity(file)).toBe('AGE-SECRET-KEY-1ABC');
  });

  it('rejects a file without a secret key', () => {
    expect(() => readIdentity('age1x')).toThrow('no age secret key');
  });
});
