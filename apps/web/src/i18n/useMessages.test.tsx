import { renderHook } from '@testing-library/react';
import { expect, it } from 'vitest';

import { LocaleProvider } from './LocaleProvider';
import { useMessages } from './useMessages';

it('reads texts in the active language', () => {
  expect(renderHook(() => useMessages()).result.current.common.save).toBe('Save');

  const { result } = renderHook(() => useMessages(), {
    wrapper: ({ children }) => (
      <LocaleProvider initialLocale="es">{children}</LocaleProvider>
    ),
  });
  expect(result.current.common.save).toBe('Guardar');
});
