import { describe, expect, it } from 'vitest';

import { renderWithDesign } from '../../testing';
import { Icon } from './Icon';

describe('Icon', () => {
  it.each([
    'chevronDown',
    'eye',
    'eyeOff',
    'image',
    'lock',
    'pencil',
    'rotate',
    'text',
    'unlock',
    'upload',
  ] as const)('draws a decorative %s icon', (name) => {
    const { container } = renderWithDesign(<Icon name={name} size="large" />);

    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelector('path')).toHaveAttribute('d');
  });
});
