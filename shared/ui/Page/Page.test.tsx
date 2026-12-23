import { screen, within } from '@testing-library/react';
import { expect, it } from 'vitest';

import { renderWithDesign } from '../../testing';
import { HeaderControls, Page, PageHeading, PageTitle } from './Page.styles';

it('is the main landmark and names the page', () => {
  renderWithDesign(
    <Page>
      <PageHeading>
        <PageTitle>Library</PageTitle>
        <HeaderControls>Controls</HeaderControls>
      </PageHeading>
    </Page>,
  );
  const page = within(screen.getByRole('main'));

  expect(page.getByRole('heading', { level: 1, name: 'Library' })).toBeVisible();
  expect(page.getByText('Controls')).toBeVisible();
});
