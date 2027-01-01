import { screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import { renderFeature } from '@features/common/testing/renderFeature';

import { Actions, Entries, Entry, Section } from './Moderation.styles';

it('keeps sections and lists readable for screen readers', () => {
  renderFeature(
    <Section aria-label="Open">
      <Entries>
        <Entry>
          <Actions>Block</Actions>
        </Entry>
      </Entries>
    </Section>,
  );

  expect(screen.getByRole('region', { name: 'Open' })).toBeVisible();
  expect(screen.getByRole('listitem')).toHaveTextContent('Block');
});
