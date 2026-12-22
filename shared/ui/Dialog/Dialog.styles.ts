import styled from 'styled-components';

export const StyledDialog = styled.dialog`
  width: min(
    100% - ${({ theme }) => theme.spacing.xl},
    ${({ theme }) => theme.sizes.dialog}
  );
  padding: ${({ theme }) => theme.spacing.lg};
  border: ${({ theme }) => theme.borders.thin} solid
    ${({ theme }) => theme.colors.border.default};
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.colors.surface.default};
  box-shadow: ${({ theme }) => theme.shadows.dialog};
  color: ${({ theme }) => theme.colors.text.primary};

  &::backdrop {
    background: ${({ theme }) => theme.colors.surface.scrim};
  }
`;

export const DialogTitle = styled.h2`
  margin-bottom: ${({ theme }) => theme.spacing.md};
  font-size: ${({ theme }) => theme.typography.size.subtitle};
`;
