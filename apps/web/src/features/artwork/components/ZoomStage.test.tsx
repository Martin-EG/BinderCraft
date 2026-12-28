import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';

import { testTemplate } from '@bindercraft/domain/testing';
import { renderWithDesign } from '@bindercraft/shared/testing';

import { createTestPlan } from '../testing/createTestPlan';
import { ZoomStage } from './ZoomStage';

const { geometry } = testTemplate;
const click = (name: string) => userEvent.click(screen.getByRole('button', { name }));

it('enlarges the page and returns to all of it', async () => {
  renderWithDesign(
    <ZoomStage geometry={geometry} plan={createTestPlan()}>
      <p>Page</p>
    </ZoomStage>,
  );
  const content = screen.getByText('Page').parentElement;
  expect(content).toHaveStyle({ width: '100%' });

  await click('Zoom in');
  expect(content).toHaveStyle({ width: '150%' });
  await click('Whole page');
  expect(content).toHaveStyle({ width: '100%' });
  await click('Fit artwork');
  expect(content).not.toHaveStyle({ width: '100%' });
});

it('has nothing to fit without artwork', () => {
  renderWithDesign(
    <ZoomStage geometry={geometry} plan={null}>
      <p>Page</p>
    </ZoomStage>,
  );

  expect(screen.getByRole('button', { name: 'Fit artwork' })).toBeDisabled();
});
