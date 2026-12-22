import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { binderRepository } from '@features/binder/data/binderRepository';
import { renderFeature } from '@features/binder/testing/renderFeature';

import { artworkBinder } from '../testing/artworkFixture';
import { ArtworkWorkspace } from './ArtworkWorkspace';

beforeEach(async () => {
  localStorage.clear();
  await binderRepository.save(artworkBinder);
});

describe('ArtworkWorkspace', () => {
  it.each([
    ['leaf-0-front', /Leaf 1 · front/],
    ['leaf-0-back', /Leaf 1 · back/],
  ])('opens %s', async (faceId, subtitle) => {
    renderFeature(<ArtworkWorkspace binderId="binder" faceId={faceId} />);

    expect(await screen.findByText(subtitle)).toBeVisible();
  });

  it.each([
    ['binder', 'removed', 'This page no longer exists', '/binders/binder'],
    ['missing', 'leaf-0-front', 'Binder not found', '/'],
  ])('recovers from %s / %s', async (binderId, faceId, title, href) => {
    renderFeature(<ArtworkWorkspace binderId={binderId} faceId={faceId} />);

    expect(await screen.findByRole('heading', { name: title })).toBeVisible();
    expect(screen.getByRole('link')).toHaveAttribute('href', href);
  });
});
