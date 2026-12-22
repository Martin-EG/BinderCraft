import { expect, it, vi } from 'vitest';

import { testTemplate } from '@bindercraft/domain/testing';
import { getFaceSize } from '@bindercraft/geometry';

import { toPointerPoint } from './toPointerPoint';

it('converts screen positions to page millimeters', () => {
  const { height, width } = getFaceSize(testTemplate.geometry);
  const area = document.createElement('div');
  vi.spyOn(area, 'getBoundingClientRect').mockReturnValue(
    new DOMRect(10, 20, width * 2, height * 2),
  );

  expect(
    toPointerPoint({ clientX: 30, clientY: 60 }, area, testTemplate.geometry),
  ).toEqual({ mmPerPixel: 0.5, x: 10, y: 20 });
});
