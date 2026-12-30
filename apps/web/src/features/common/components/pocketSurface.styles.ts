import { css } from 'styled-components';

export const pocketSurface = css`
  container-type: inline-size;
  border: ${({ theme }) => theme.borders.thin} solid
    ${({ theme }) => theme.colors.binder.pocketBorder};
  border-radius: ${({ theme }) => theme.radius.xs};
  background: ${({ theme }) => theme.colors.binder.pocket};
  color: ${({ theme }) => theme.colors.binder.pocketNumber};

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
`;
