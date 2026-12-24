import { afterEach, expect, it, vi } from 'vitest';

import { copySelectedText } from './copySelectedText';

const stubCopyCommand = (runCommand: () => boolean) =>
  Object.assign(document, { execCommand: vi.fn(runCommand) });

const dispatchCopy = (setData: () => void) => {
  const event = Object.assign(new Event('copy', { bubbles: true, cancelable: true }), {
    clipboardData: { setData },
  });
  document.getSelection()?.anchorNode?.dispatchEvent(event);
  return event;
};

afterEach(() => {
  Reflect.deleteProperty(document, 'execCommand');
  document.body.replaceChildren();
});

it('copies the exact text and leaves the page as it was', () => {
  const setData = vi.fn();
  stubCopyCommand(() => dispatchCopy(setData).defaultPrevented);

  expect(copySelectedText('Paint\n- a lake')).toBe(true);
  expect(setData).toHaveBeenCalledWith('text/plain', 'Paint\n- a lake');
  expect(document.body).toBeEmptyDOMElement();
  expect(document.getSelection()?.rangeCount).toBe(0);
});

it('selects the text inside the open dialog', () => {
  const dialog = document.createElement('dialog');
  dialog.open = true;
  document.body.append(dialog);
  let isInside = false;
  stubCopyCommand(() => {
    isInside = dialog.contains(document.getSelection()?.anchorNode ?? null);
    return true;
  });

  copySelectedText('Paint');
  expect(isInside).toBe(true);
  expect(dialog).toBeEmptyDOMElement();
});

it('reports when the browser copies nothing', () => {
  expect(copySelectedText('Paint')).toBe(false);
  stubCopyCommand(() => true);
  expect(copySelectedText('Paint')).toBe(false);
  stubCopyCommand(() => {
    dispatchCopy(vi.fn());
    return false;
  });
  expect(copySelectedText('Paint')).toBe(false);
  expect(document.body).toBeEmptyDOMElement();
});
