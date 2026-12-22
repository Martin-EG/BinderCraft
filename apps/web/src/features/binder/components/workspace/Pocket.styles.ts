import styled from 'styled-components';

import type { RelativeRect } from '@bindercraft/geometry';

const toPercent = (fraction: number): string => `${fraction * 100}%`;

export const PocketButton = styled.button<{
  readonly $isDropTarget: boolean;
  readonly $rect: RelativeRect;
}>`
  position: absolute;
  top: ${({ $rect }) => toPercent($rect.top)};
  left: ${({ $rect }) => toPercent($rect.left)};
  width: ${({ $rect }) => toPercent($rect.width)};
  height: ${({ $rect }) => toPercent($rect.height)};
  padding: 0;
  container-type: inline-size;
  border: ${({ theme }) => theme.borders.thin} solid
    ${({ theme }) => theme.colors.binder.pocketBorder};
  border-radius: ${({ theme }) => theme.radius.xs};
  background: ${({ theme }) => theme.colors.binder.pocket};
  color: ${({ theme }) => theme.colors.binder.pocketNumber};
  cursor: pointer;

  &::after {
    position: absolute;
    inset: 0;
    background: linear-gradient(
      115deg,
      transparent 35%,
      ${({ theme }) => theme.colors.binder.sheen} 36% 52%,
      transparent 53%
    );
    content: '';
    pointer-events: none;
  }

  &:hover,
  &:focus-visible,
  &[aria-pressed='true'] {
    outline: ${({ theme }) => theme.borders.focus} solid
      ${({ theme }) => theme.colors.binder.selection};
    outline-offset: 0;
  }

  ${({ $isDropTarget, theme }) =>
    $isDropTarget ? { background: theme.colors.binder.selection } : null}
`;

export const PocketNumber = styled.span`
  font-size: ${({ theme }) => theme.typography.size.pocket};
`;
