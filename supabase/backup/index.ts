import { createServices } from './createServices';
import { runCommand } from './runCommand';

const log = (message: string) => process.stdout.write(`${message}\n`);

runCommand(process.argv.slice(2), createServices(process.env), log).catch(
  (error: unknown) => {
    process.stderr.write(`${error instanceof Error ? error.message : error}\n`);
    process.exitCode = 1;
  },
);
