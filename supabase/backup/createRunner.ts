import { spawn } from 'node:child_process';

export type Run = (
  command: string,
  args: readonly string[],
  input?: Uint8Array,
) => Promise<Buffer>;

export const createRunner =
  (environment: Readonly<Record<string, string | undefined>>): Run =>
  (command, args, input) =>
    new Promise((resolve, reject) => {
      const child = spawn(command, args, { env: environment });
      const output: Buffer[] = [];
      const errors: Buffer[] = [];
      child.stdout.on('data', (chunk: Buffer) => output.push(chunk));
      child.stderr.on('data', (chunk: Buffer) => errors.push(chunk));
      child.on('error', reject);
      child.on('close', (code) => {
        if (code === 0) return resolve(Buffer.concat(output));
        // Later lines can quote rows, and the logs of a public repository are public.
        const reason = Buffer.concat(errors).toString().split('\n')[0];
        reject(new Error(`${command} failed (${code}): ${reason}`));
      });
      // A command that fails early closes its input. Its exit code reports the reason.
      child.stdin.on('error', () => undefined);
      child.stdin.end(input);
    });
