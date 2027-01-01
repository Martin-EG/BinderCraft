import { S3Client } from '@aws-sdk/client-s3';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { createS3Archive } from './createS3Archive';

const createArchive = (...responses: readonly object[]) => {
  const send = vi.spyOn(S3Client.prototype, 'send');
  for (const response of responses) send.mockResolvedValueOnce(response as never);
  const archive = createS3Archive({
    accessKeyId: 'id',
    bucket: 'copies',
    endpoint: 'https://s3.example.test',
    region: 'test',
    secretAccessKey: 'secret',
  });
  const inputs = () => send.mock.calls.map(([command]) => command.input);
  return { archive, inputs };
};

afterEach(() => vi.restoreAllMocks());

describe('createS3Archive', () => {
  it('lists every page of keys', async () => {
    const { archive, inputs } = createArchive(
      { Contents: [{ Key: 'files/a' }], NextContinuationToken: 'next' },
      { Contents: [{ Key: 'files/b' }, {}] },
    );

    await expect(archive.list('files/')).resolves.toEqual(['files/a', 'files/b']);
    expect(inputs()[1]).toMatchObject({ Bucket: 'copies', ContinuationToken: 'next' });
  });

  it('lists an empty bucket', async () => {
    const { archive } = createArchive({});

    await expect(archive.list('files/')).resolves.toEqual([]);
  });

  it('reads the content of a key', async () => {
    const bytes = new Uint8Array([1]);
    const { archive } = createArchive({
      Body: { transformToByteArray: async () => bytes },
    });

    await expect(archive.read('a')).resolves.toBe(bytes);
  });

  it('rejects a key without content', async () => {
    const { archive } = createArchive({});

    await expect(archive.read('a')).rejects.toThrow('no content: a');
  });

  it('writes and removes a key', async () => {
    const { archive, inputs } = createArchive({}, {});
    const bytes = new Uint8Array([1]);

    await archive.write('a', bytes);
    await archive.remove('a');

    expect(inputs()).toEqual([
      { Body: bytes, Bucket: 'copies', Key: 'a' },
      { Bucket: 'copies', Key: 'a' },
    ]);
  });
});
