import styled from 'styled-components';

export const WorkspaceLayout = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.spacing.lg};
  align-items: start;

  @media (min-width: ${({ theme }) => theme.breakpoints.desktop}) {
    grid-template-columns: minmax(0, 1fr) ${({ theme }) => theme.sizes.sidebar};
  }
`;
