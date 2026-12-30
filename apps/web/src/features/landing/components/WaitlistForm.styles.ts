import styled from 'styled-components';

import { visuallyHidden } from '@bindercraft/shared/design';
import { Button } from '@bindercraft/shared/ui';

export const WaitlistPanel = styled.section`
  display: grid;
  width: 100%;
  gap: ${({ theme }) => theme.spacing.sm};
  padding: ${({ theme }) => theme.spacing.md};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.surface.default};
  color: ${({ theme }) => theme.colors.text.primary};
  scroll-margin-top: ${({ theme }) => theme.spacing.md};
`;

export const WaitlistTitle = styled.h2`
  font-size: ${({ theme }) => theme.typography.size.subtitle};
`;

export const WaitlistFields = styled.form`
  display: grid;
  gap: ${({ theme }) => theme.spacing.sm};
`;

export const ConsentText = styled.p`
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: ${({ theme }) => theme.typography.size.caption};
`;

export const TrapField = styled.input`
  ${visuallyHidden}
`;

export const AccentButton = styled(Button)`
  background: ${({ theme }) => theme.colors.brand.accent};
  color: ${({ theme }) => theme.colors.brand.onAccent};

  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.colors.brand.accentHover};
  }
`;

export const DoneMessage = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.spacing.xs};
  overflow-wrap: anywhere;
`;
