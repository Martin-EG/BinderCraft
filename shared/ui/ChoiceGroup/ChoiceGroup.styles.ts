import styled from 'styled-components';

import { visuallyHidden } from '../../design/css/visuallyHidden.styles';

export const Fieldset = styled.fieldset`
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;

  &:disabled {
    opacity: ${({ theme }) => theme.opacity.disabled};
  }
`;

export const Legend = styled.legend<{ readonly $isHidden: boolean }>`
  margin-bottom: ${({ theme }) => theme.spacing.xs};
  padding: 0;
  font-weight: ${({ theme }) => theme.typography.weight.medium};
  ${({ $isHidden }) => ($isHidden ? visuallyHidden : null)}
`;

export const Choices = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing.sm};
`;

export const ChoiceCard = styled.label`
  position: relative;
  isolation: isolate;
  display: grid;
  justify-items: center;
  align-content: end;
  gap: ${({ theme }) => theme.spacing.xs};
  padding: ${({ theme }) => theme.spacing.sm};
  border: ${({ theme }) => theme.borders.thick} solid
    ${({ theme }) => theme.colors.border.default};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.surface.default};
  cursor: pointer;

  &:hover {
    border-color: ${({ theme }) => theme.colors.border.control};
  }

  &:has(input:checked) {
    border-color: ${({ theme }) => theme.colors.interactive.primary};
  }

  &:has(input:focus-visible) {
    outline: ${({ theme }) => theme.borders.focus} solid
      ${({ theme }) => theme.colors.border.focus};
    outline-offset: ${({ theme }) => theme.borders.thick};
  }
`;

export const ChoiceInput = styled.input`
  position: absolute;
  z-index: 1;
  inset: 0;
  margin: 0;
  opacity: 0;
  cursor: inherit;
`;

export const ChoiceLabel = styled.span<{ readonly $isHidden: boolean }>`
  ${({ $isHidden }) => ($isHidden ? visuallyHidden : null)}
`;

export const ChoiceDescription = styled.span`
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: ${({ theme }) => theme.typography.size.caption};
`;
