import styled from 'styled-components';

export const DragArea = styled.div<{ readonly $isDraggable: boolean }>`
  position: relative;
  user-select: none;

  button[aria-pressed='true'] {
    cursor: ${({ $isDraggable }) => ($isDraggable ? 'move' : null)};
    touch-action: ${({ $isDraggable }) => ($isDraggable ? 'none' : null)};
  }
`;
