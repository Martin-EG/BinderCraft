type Settings = Readonly<Record<string, string | undefined>>;

// Supabase provides the new keys as a JSON object. Older projects only have the other name.
export const readKey = (settings: Settings, name: string, legacyName: string): string => {
  const keys: Record<string, string> = JSON.parse(settings[name] || '{}');
  const key = keys.default ?? settings[legacyName];
  if (!key) throw new Error(`Missing ${name}`);
  return key;
};
