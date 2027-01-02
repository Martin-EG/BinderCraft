import styled from 'styled-components';

export const ColorLabel = styled.label`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.sm};
  font-weight: ${({ theme }) => theme.typography.weight.medium};
`;

export const ColorInput = styled.input`
  width: ${({ theme }) => theme.sizes.thumbnail};
  height: ${({ theme }) => theme.sizes.control};
  padding: ${({ theme }) => theme.spacing.xxs};
  border: ${({ theme }) => theme.borders.thin} solid
    ${({ theme }) => theme.colors.border.control};
  border-radius: ${({ theme }) => theme.radius.sm};
  background: ${({ theme }) => theme.colors.surface.default};
  cursor: pointer;

  &:disabled {
    cursor: not-allowed;
    opacity: ${({ theme }) => theme.opacity.disabled};
  }
`;
