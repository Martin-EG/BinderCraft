import styled, { css } from 'styled-components';

const activeStyles = css`
  padding: ${({ theme }) => `${theme.spacing.xs} ${theme.spacing.md}`};
  border: ${({ theme }) => theme.borders.thin} solid
    ${({ theme }) => theme.colors.border.control};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.surface.default};
  box-shadow: ${({ theme }) => theme.shadows.dialog};
`;

export const Bar = styled.div<{ readonly $isActive: boolean }>`
  position: sticky;
  bottom: ${({ theme }) => theme.spacing.md};
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
  justify-self: center;
  ${({ $isActive }) => ($isActive ? activeStyles : null)}
`;
