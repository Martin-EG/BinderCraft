import styled from 'styled-components';

export const Bar = styled.nav`
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xxs};
  min-height: ${({ theme }) => theme.sizes.bottomBar};
  padding-inline: ${({ theme }) => theme.spacing.xs};
  border-top: ${({ theme }) => theme.borders.thin} solid
    ${({ theme }) => theme.colors.border.default};
  background: ${({ theme }) => theme.colors.surface.default};
`;

export const Actions = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.xxs};
  margin-left: auto;
`;

export const Options = styled.div`
  display: grid;
  justify-items: start;
  gap: ${({ theme }) => theme.spacing.md};
`;
