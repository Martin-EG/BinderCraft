import { describe, expect, it } from 'vitest';

import { createSettingsReader } from './createSettingsReader';

describe('createSettingsReader', () => {
  it('reads a value without surrounding spaces', () => {
    expect(createSettingsReader({ NAME: ' value\n' })('NAME')).toBe('value');
  });

  it.each([undefined, '', '  '])('names a missing variable (%j)', (value) => {
    expect(() => createSettingsReader({ NAME: value })('NAME')).toThrow('NAME');
  });
});
