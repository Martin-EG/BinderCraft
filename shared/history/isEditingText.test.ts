import { expect, it } from 'vitest';

import { isEditingText } from './isEditingText';

const createInput = (type: string) =>
  Object.assign(document.createElement('input'), { type });

it('recognizes fields with their own text undo', () => {
  expect(isEditingText(createInput('text'))).toBe(true);
  expect(isEditingText(createInput('search'))).toBe(true);
  expect(isEditingText(document.createElement('textarea'))).toBe(true);
  expect(isEditingText(createInput('range'))).toBe(false);
  expect(isEditingText(createInput('radio'))).toBe(false);
  expect(isEditingText(document.body)).toBe(false);
  expect(isEditingText(null)).toBe(false);
});
