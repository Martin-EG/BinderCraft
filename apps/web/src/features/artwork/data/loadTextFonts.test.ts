import { expect, it, vi } from 'vitest';

import { createEditedLayer } from '../testing/createEditedLayer';
import { createTextLayer } from '../testing/createTextLayer';
import { loadTextFonts } from './loadTextFonts';

it('loads the fonts and characters used by text', async () => {
  const load = vi.spyOn(document.fonts, 'load').mockResolvedValue([]);
  await loadTextFonts([createEditedLayer(), createTextLayer({ isBold: true })]);

  expect(load).toHaveBeenCalledExactlyOnceWith(
    expect.stringMatching(/^700 100px 'Figtree/),
    'Hello',
  );
  load.mockRejectedValue(new Error('Offline'));
  await expect(loadTextFonts([createTextLayer()])).rejects.toThrow('Offline');
});
