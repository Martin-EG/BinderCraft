export type Environment = Readonly<Record<string, string | undefined>>;

export const createSettingsReader =
  (environment: Environment) =>
  (name: string): string => {
    const value = environment[name]?.trim();
    if (!value) throw new Error(`Set the environment variable ${name}`);
    return value;
  };
