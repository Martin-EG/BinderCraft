import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { designRepository } from '@features/artwork/data/designRepository';
import { artworkBinder } from '@features/artwork/testing/artworkFixture';
import { renderWithCards } from '@features/cards/testing/renderWithCards';

import { binderRepository } from '../../data/binderRepository';
import { ArtworkWorkspace } from './ArtworkWorkspace';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));

beforeEach(async () => {
  localStorage.clear();
  await binderRepository.save(artworkBinder);
});

describe('ArtworkWorkspace', () => {
  it.each([
    ['leaf-0-front', /Leaf 1 · front/],
    ['leaf-0-back', /Leaf 1 · back/],
  ])('opens %s', async (faceId, subtitle) => {
    renderWithCards(<ArtworkWorkspace binderId="binder" faceId={faceId} />);

    expect(await screen.findByText(subtitle)).toBeVisible();
  });

  it.each([
    ['binder', 'removed', 'This page no longer exists', '/binders/binder'],
    ['missing', 'leaf-0-front', 'Binder not found', '/binders'],
  ])('recovers from %s / %s', async (binderId, faceId, title, href) => {
    renderWithCards(<ArtworkWorkspace binderId={binderId} faceId={faceId} />);

    expect(await screen.findByRole('heading', { name: title })).toBeVisible();
    expect(screen.getByRole('link')).toHaveAttribute('href', href);
  });

  it('does not call a binder that fails to load missing', async () => {
    localStorage.setItem('cloud:bindercraft:binder:broken', '{');
    renderWithCards(<ArtworkWorkspace binderId="broken" faceId="leaf-0-front" />);

    expect(
      await screen.findByRole('heading', { name: 'This binder could not be opened' }),
    ).toBeVisible();
    expect(screen.queryByText('Binder not found')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'My binders' })).toBeVisible();
  });

  it('does not open an empty editor over a design that failed to load', async () => {
    const list = vi
      .spyOn(designRepository, 'list')
      .mockRejectedValue(new Error('Offline'));
    renderWithCards(<ArtworkWorkspace binderId="binder" faceId="leaf-0-front" />);

    expect(
      await screen.findByRole('heading', { name: 'This design could not be opened' }),
    ).toBeVisible();
    list.mockRestore();
  });
});
