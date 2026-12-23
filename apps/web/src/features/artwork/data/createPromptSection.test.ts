import { expect, it } from 'vitest';

import { createPromptSection } from './createPromptSection';

it('lists every line under its title', () => {
  expect(createPromptSection('Image', ['Wide', 'Bright'])).toBe(
    'Image\n- Wide\n- Bright',
  );
});
