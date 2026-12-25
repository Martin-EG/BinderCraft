import { fireEvent, render, screen } from '@testing-library/react';
import { useRef } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { useSheetDrag } from './useSheetDrag';

const onResult = vi.fn();

const Panel = () => {
  const panel = useRef<HTMLDivElement>(null);
  const startDrag = useSheetDrag(panel, { canExpand: true, isExpanded: false, onResult });
  return (
    <div data-testid="panel" onPointerDown={startDrag} ref={panel}>
      Panel
    </div>
  );
};

const point = (clientY: number, isPrimary = true) => ({ button: 0, clientY, isPrimary });

describe('useSheetDrag', () => {
  it('follows the finger down and reports the result', () => {
    render(<Panel />);
    const panel = screen.getByTestId('panel');
    fireEvent.pointerDown(panel, point(100));
    fireEvent.pointerMove(window, point(300, false));
    expect(panel).not.toHaveAttribute('data-dragging');

    fireEvent.pointerMove(window, point(180));
    expect(panel.style.getPropertyValue('--sheet-drag')).toBe('80px');
    fireEvent.pointerUp(window, point(300, false));
    fireEvent.pointerUp(window, point(180));

    expect(onResult).toHaveBeenCalledExactlyOnceWith('close');
    expect(panel.style.getPropertyValue('--sheet-drag')).toBe('');
  });

  it('forgets a cancelled gesture and other fingers', () => {
    onResult.mockClear();
    render(<Panel />);
    const panel = screen.getByTestId('panel');
    fireEvent.pointerDown(panel, point(100, false));
    fireEvent.pointerUp(window, point(300));
    fireEvent.pointerDown(panel, point(100));
    fireEvent.pointerCancel(window);
    fireEvent.pointerUp(window, point(300));

    expect(onResult).not.toHaveBeenCalled();
  });
});
