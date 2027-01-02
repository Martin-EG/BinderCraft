import styled from 'styled-components';

import { visuallyHidden } from '../../design/css/visuallyHidden.styles';

export const Field = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.spacing.xxs};
`;

export const Label = styled.label<{ readonly $isHidden?: boolean }>`
  font-weight: ${({ theme }) => theme.typography.weight.medium};
  ${({ $isHidden }) => ($isHidden ? visuallyHidden : null)}
`;

export const Input = styled.input`
  width: 100%;
  min-height: ${({ theme }) => theme.sizes.control};
  padding: ${({ theme }) => `${theme.spacing.xs} ${theme.spacing.sm}`};
  border: ${({ theme }) => theme.borders.thin} solid
    ${({ theme }) => theme.colors.border.control};
  border-radius: ${({ theme }) => theme.radius.sm};
  background: ${({ theme }) => theme.colors.surface.default};
  color: ${({ theme }) => theme.colors.text.primary};

  &[aria-invalid='true'] {
    border-color: ${({ theme }) => theme.colors.status.error};
  }

  &:disabled {
    cursor: not-allowed;
    opacity: ${({ theme }) => theme.opacity.disabled};
  }
`;

export const ErrorText = styled.p`
  color: ${({ theme }) => theme.colors.status.error};
  font-size: ${({ theme }) => theme.typography.size.caption};
`;
