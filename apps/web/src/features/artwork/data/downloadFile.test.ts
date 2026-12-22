import { afterEach, describe, expect, it, vi } from 'vitest';

import { downloadFile } from './downloadFile';

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('downloadFile', () => {
  it('starts a named download and releases its URL', () => {
    vi.useFakeTimers();
    const createUrl = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:file');
    const revokeUrl = vi.spyOn(URL, 'revokeObjectURL').mockReturnValue();
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(function assertLink(this: HTMLAnchorElement) {
        expect(this.download).toBe('art.pdf');
        expect(this.href).toBe('blob:file');
      });

    downloadFile({
      bytes: new Uint8Array([1]),
      mimeType: 'application/pdf',
      name: 'art.pdf',
    });
    vi.runAllTimers();

    expect(createUrl).toHaveBeenCalledOnce();
    expect(click).toHaveBeenCalledOnce();
    expect(revokeUrl).toHaveBeenCalledExactlyOnceWith('blob:file');
  });
});
