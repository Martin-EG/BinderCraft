import styled from 'styled-components';

import { DialogActions } from '@bindercraft/shared/ui';

export const CoverPreview = styled.div`
  position: sticky;
  z-index: 1;
  top: calc(-1 * ${({ theme }) => theme.spacing.lg});
  display: grid;
  justify-items: center;
  margin-top: calc(-1 * ${({ theme }) => theme.spacing.md});
  padding-block: ${({ theme }) => `${theme.spacing.lg} ${theme.spacing.xs}`};
  background: ${({ theme }) => theme.colors.surface.default};

  > span {
    width: ${({ theme }) => theme.sizes.coverPreview};
  }
`;

export const StickyActions = styled(DialogActions)`
  position: sticky;
  z-index: 1;
  bottom: calc(-1 * ${({ theme }) => theme.spacing.lg});
  margin-bottom: calc(-1 * ${({ theme }) => theme.spacing.lg});
  padding-block: ${({ theme }) => `${theme.spacing.xs} ${theme.spacing.lg}`};
  background: ${({ theme }) => theme.colors.surface.default};
`;
