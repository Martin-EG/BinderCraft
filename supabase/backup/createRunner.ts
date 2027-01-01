import { spawn } from 'node:child_process';

import type { Environment } from './types/environment';
import type { Run } from './types/run';

export const createRunner =
  (environment: Environment): Run =>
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
        // One line only: later ones can quote rows, and public logs can be read by all.
        const lines = Buffer.concat(errors).toString().split('\n');
        const reason = lines.find((line) => /error|fatal/i.test(line)) ?? lines[0];
        reject(new Error(`${command} failed (${code}): ${reason}`));
      });
      // A command that fails early closes its input. Its exit code reports the reason.
      child.stdin.on('error', () => undefined);
      child.stdin.end(input);
    });
