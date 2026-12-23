import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { downloadFile } from '../data/downloadFile';
import { ArtPromptResult } from './ArtPromptResult';

vi.mock('../data/downloadFile');

afterEach(() => vi.restoreAllMocks());

describe('ArtPromptResult', () => {
  it('copies and downloads the same text', async () => {
    const user = userEvent.setup();
    renderWithDesign(<ArtPromptResult hasCard text="Paint a × lake" />);
    await user.click(screen.getByRole('button', { name: 'Copy prompt' }));
    expect(await navigator.clipboard.readText()).toBe('Paint a × lake');
    expect(screen.getByRole('status')).toHaveTextContent('Prompt copied');

    await user.click(screen.getByRole('button', { name: 'Download as text' }));
    const [file] = vi.mocked(downloadFile).mock.lastCall ?? [];
    expect(file?.name).toBe('bindercraft-art-prompt.txt');
    expect(new TextDecoder().decode(file?.bytes)).toBe('Paint a × lake');
  });

  it('explains how to copy by hand', async () => {
    const user = userEvent.setup();
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('Denied'));
    renderWithDesign(<ArtPromptResult hasCard text="Paint" />);
    await user.click(screen.getByRole('button', { name: 'Copy prompt' }));

    expect(screen.getByRole('status')).toHaveTextContent('Select the text');
  });

  it('asks for a card photo only when a card is used', async () => {
    const { rerender } = renderWithDesign(<ArtPromptResult hasCard text="Paint" />);
    expect(screen.getByText(/attach a photo of the card/)).toBeVisible();
    rerender(<ArtPromptResult hasCard={false} text="Paint" />);
    expect(screen.queryByText(/attach a photo of the card/)).toBeNull();

    const field = screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Prompt' });
    await userEvent.click(field);
    expect(field).toHaveAttribute('readonly');
  });
});
