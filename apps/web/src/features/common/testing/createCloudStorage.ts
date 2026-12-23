const PREFIX = 'cloud:';

// Keeps the in-memory account separate from records saved by older versions.
export const createCloudStorage = (storage: Storage): Storage => {
  const listKeys = (): string[] =>
    Array.from({ length: storage.length }, (_, index) => storage.key(index) ?? '')
      .filter((key) => key.startsWith(PREFIX))
      .map((key) => key.slice(PREFIX.length));

  return {
    get length() {
      return listKeys().length;
    },
    clear: () => listKeys().forEach((key) => storage.removeItem(`${PREFIX}${key}`)),
    getItem: (key) => storage.getItem(`${PREFIX}${key}`),
    key: (index) => listKeys()[index] ?? null,
    removeItem: (key) => storage.removeItem(`${PREFIX}${key}`),
    setItem: (key, value) => storage.setItem(`${PREFIX}${key}`, value),
  };
};
