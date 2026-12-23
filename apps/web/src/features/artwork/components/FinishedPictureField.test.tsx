import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { renderFeature } from '@features/common/testing/renderFeature';
import { createImageFile } from '@features/images/testing/createImageFile';

import { FinishedPictureField } from './FinishedPictureField';

const label = /Add the finished picture/;

describe('FinishedPictureField', () => {
  it('continues only after the picture was added', async () => {
    const onAdd = vi.fn().mockResolvedValueOnce(false).mockResolvedValue(true);
    const onAdded = vi.fn();
    renderFeature(
      <FinishedPictureField
        error="damaged"
        isFull={false}
        onAdd={onAdd}
        onAdded={onAdded}
      />,
    );
    expect(screen.queryByRole('alert')).toBeNull();
    await userEvent.upload(screen.getByLabelText(label), createImageFile());
    expect(await screen.findByRole('alert')).toBeVisible();
    expect(onAdded).not.toHaveBeenCalled();

    await userEvent.upload(screen.getByLabelText(label), createImageFile());
    await waitFor(() => expect(onAdded).toHaveBeenCalledOnce());
  });

  it('explains when no layer can be added', () => {
    renderFeature(
      <FinishedPictureField error={null} isFull onAdd={vi.fn()} onAdded={vi.fn()} />,
    );

    expect(screen.getByText(/up to 8 layers/)).toBeVisible();
    expect(screen.queryByLabelText(label)).toBeNull();
  });
});
