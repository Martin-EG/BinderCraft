import { describe, expect, it } from 'vitest';

import { createRunner } from './createRunner';

const run = createRunner({ ...process.env, GREETING: 'hello' });
const node = process.execPath;

describe('createRunner', () => {
  it('returns the output of a command with its environment and input', async () => {
    const script =
      'process.stdout.write(process.env.GREETING + " "); process.stdin.pipe(process.stdout)';

    const output = await run(node, ['-e', script], Buffer.from('world'));

    expect(output.toString()).toBe('hello world');
  });

  it('reports only the first line of an error, which has no rows', async () => {
    const script = 'console.error("broken\\nprivate row"); process.exit(3)';

    await expect(run(node, ['-e', script])).rejects.toThrow(/failed \(3\): broken$/);
  });

  it('prefers the line with the error to an earlier warning', async () => {
    const script = 'console.error("warning: old\\nerror: broken"); process.exit(1)';

    await expect(run(node, ['-e', script])).rejects.toThrow(/: error: broken$/);
  });

  it('reports a command that is not installed', async () => {
    await expect(run('missing-command', [])).rejects.toThrow('ENOENT');
  });
});
