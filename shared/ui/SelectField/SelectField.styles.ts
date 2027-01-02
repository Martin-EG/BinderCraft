import styled from 'styled-components';

export const Field = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.spacing.xxs};
  min-width: 0;
`;

export const Label = styled.label`
  font-weight: ${({ theme }) => theme.typography.weight.medium};
`;

export const SelectBox = styled.span`
  position: relative;
  display: block;
  color: ${({ theme }) => theme.colors.text.primary};

  svg {
    position: absolute;
    top: 50%;
    right: ${({ theme }) => theme.spacing.sm};
    transform: translateY(-50%);
    pointer-events: none;
  }
`;

export const Select = styled.select`
  width: 100%;
  min-height: ${({ theme }) => theme.sizes.control};
  padding: ${({ theme }) => `${theme.spacing.xs} ${theme.spacing.sm}`};
  padding-right: ${({ theme }) =>
    `calc(${theme.sizes.icon} + ${theme.spacing.sm} + ${theme.spacing.xs})`};
  border: ${({ theme }) => theme.borders.thin} solid
    ${({ theme }) => theme.colors.border.control};
  border-radius: ${({ theme }) => theme.radius.sm};
  background: ${({ theme }) => theme.colors.surface.default};
  color: ${({ theme }) => theme.colors.text.primary};
  text-overflow: ellipsis;
  appearance: none;
  cursor: pointer;

  &:disabled {
    cursor: not-allowed;
    opacity: ${({ theme }) => theme.opacity.disabled};
  }
`;
