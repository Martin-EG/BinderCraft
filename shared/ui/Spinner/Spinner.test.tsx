import { describe, expect, it } from 'vitest';

import { getAxeViolations, renderWithDesign } from '../../testing';
import { Spinner } from './Spinner';

describe('Spinner', () => {
  it('stays hidden from assistive technology', async () => {
    const { container } = renderWithDesign(<Spinner />);

    expect(container.querySelector('span')).toHaveAttribute('aria-hidden', 'true');
    expect(await getAxeViolations(container)).toEqual([]);
  });
});
