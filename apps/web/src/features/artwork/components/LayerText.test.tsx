import { expect, it } from 'vitest';

import { renderWithDesign } from '@bindercraft/shared/testing';

import { layoutText } from '../data/layoutText';
import { createTextLayer } from '../testing/createTextLayer';
import { LayerText } from './LayerText';

it('draws lines with the same layout that is printed', () => {
  const layer = createTextLayer({
    align: 'right',
    content: 'One\nTwo',
    isBold: true,
    opacity: 50,
    rotation: 30,
  });
  const { container } = renderWithDesign(
    <LayerText
      artboard={{ height: 100, width: 100 }}
      insert={{ height: 100, width: 100, x: 0, y: 0 }}
      layer={layer}
    />,
  );
  const graphic = container.querySelector('svg');
  const lines = [...container.querySelectorAll('text')];
  const layout = layoutText(layer);

  expect(graphic).toHaveStyle({ opacity: '0.5', transform: 'rotate(30deg)' });
  expect(graphic).toHaveAttribute('viewBox', `0 0 ${layout.width} ${layout.height}`);
  expect(graphic).toHaveAttribute('font-weight', '700');
  expect(graphic).toHaveAttribute('text-anchor', 'end');
  expect(lines.map(({ textContent }) => textContent)).toEqual(['One', 'Two']);
  expect(lines.map((line) => Number(line.getAttribute('y')))).toEqual(
    layout.lines.map(({ baseline }) => baseline),
  );
});
