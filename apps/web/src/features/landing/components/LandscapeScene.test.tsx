import { expect, it } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { reflections, stars, SUN } from '../data/landscape';
import { LandscapeScene } from './LandscapeScene';

it('draws the whole lakeside with its own gradients each time', () => {
  const { container } = renderWithDesign(
    <svg>
      <LandscapeScene />
      <LandscapeScene />
    </svg>,
  );
  const ids = [...container.querySelectorAll('[id]')].map(({ id }) => id);

  expect(new Set(ids).size).toBe(6);
  expect(container.querySelectorAll(`circle[r="${SUN.radius}"]`)).toHaveLength(2);
  expect(container.querySelectorAll('circle')).toHaveLength(2 * (stars.length + 2));
  expect(container.querySelectorAll('rect')).toHaveLength(2 * (reflections.length + 2));
});
