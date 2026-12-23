import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { renderFeature } from '@features/binder/testing/renderFeature';

import { ShareLinkField } from './ShareLinkField';

const URL = 'https://example.com/share#token';

describe('ShareLinkField', () => {
  it('copies the link and announces it', async () => {
    const user = userEvent.setup();
    renderFeature(<ShareLinkField url={URL} />);
    await user.click(screen.getByRole('button', { name: 'Copy link' }));

    expect(await navigator.clipboard.readText()).toBe(URL);
    expect(screen.getByRole('status')).toHaveTextContent('Link copied.');
  });

  it('offers a selected link when copying fails', async () => {
    const user = userEvent.setup();
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('Denied'));
    renderFeature(<ShareLinkField url={URL} />);
    await user.click(screen.getByRole('button', { name: 'Copy link' }));
    expect(screen.getByRole('status')).toHaveTextContent('not copied');

    const field = screen.getByRole<HTMLInputElement>('textbox', { name: 'Link' });
    field.focus();
    expect([field.selectionStart, field.selectionEnd]).toEqual([0, URL.length]);
  });
});
