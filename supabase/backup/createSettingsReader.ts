import type { Environment } from './types/environment';

export const createSettingsReader =
  (environment: Environment) =>
  (name: string): string => {
    const value = environment[name]?.trim();
    if (!value) throw new Error(`Set the environment variable ${name}`);
    return value;
  };
