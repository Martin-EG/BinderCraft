import { css } from 'styled-components';

export const visuallyHidden = css`
  position: absolute;
  width: ${({ theme }) => theme.borders.thin};
  height: ${({ theme }) => theme.borders.thin};
  margin: 0;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
`;
