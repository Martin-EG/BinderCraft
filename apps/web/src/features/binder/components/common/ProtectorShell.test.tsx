import { expect, it } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { ProtectorShell } from './ProtectorShell';

const aperture = { width: 80, height: 100 };

it('outlines the protector only when the pocket has one', () => {
  const protector = { width: 60, height: 90, thickness: 2 };
  const { container, rerender } = renderWithDesign(
    <ProtectorShell aperture={aperture} protector={protector} />,
  );
  const shell = container.querySelector('[data-protector]');
  expect(shell?.parentElement).toHaveStyle({ left: '12.5%', width: '75%' });

  rerender(<ProtectorShell aperture={aperture} protector={null} />);
  expect(container.querySelector('[data-protector]')).toBeNull();
});
