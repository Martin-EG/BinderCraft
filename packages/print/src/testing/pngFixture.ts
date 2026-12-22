const ONE_PIXEL_PNG =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

export const createPngFixture = (): Uint8Array<ArrayBuffer> =>
  Uint8Array.from(atob(ONE_PIXEL_PNG), (character) => character.charCodeAt(0));
