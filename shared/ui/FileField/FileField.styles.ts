import styled from 'styled-components';

import type { ButtonStyleProps } from '../Button/Button.styles';
import { buttonStyles } from '../Button/Button.styles';

export const FileContainer = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.spacing.xs};
`;

export const FileLabel = styled.label`
  font-weight: ${({ theme }) => theme.typography.weight.medium};
`;

export const DropZone = styled.div<{ readonly $isDragging: boolean }>`
  position: relative;
  display: grid;
  justify-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
  padding: ${({ theme }) => `${theme.spacing.lg} ${theme.spacing.md}`};
  border: ${({ theme }) => theme.borders.thick} dashed
    ${({ $isDragging, theme }) =>
      $isDragging ? theme.colors.interactive.primary : theme.colors.border.control};
  border-radius: ${({ theme }) => theme.radius.sm};
  background: ${({ $isDragging, theme }) =>
    $isDragging ? theme.colors.interactive.quietHover : 'transparent'};
  color: ${({ theme }) => theme.colors.text.secondary};
  text-align: center;

  &:has(input:focus-visible) {
    outline: ${({ theme }) => theme.borders.focus} solid
      ${({ theme }) => theme.colors.border.focus};
    outline-offset: ${({ theme }) => theme.borders.thick};
  }
`;

export const DropPrompt = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.spacing.xxs};
`;

export const FileName = styled.p`
  color: ${({ theme }) => theme.colors.text.primary};
  overflow-wrap: anywhere;
`;

export const BrowseLabel = styled.span<ButtonStyleProps>`
  ${buttonStyles}

  ${DropZone}:hover & {
    background: ${({ theme }) => theme.colors.interactive.quietHover};
  }
`;

export const FileInput = styled.input`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;

  &::file-selector-button {
    cursor: pointer;
  }
`;

export const FileHint = styled.p`
  font-size: ${({ theme }) => theme.typography.size.caption};
`;

export const FileError = styled.p`
  color: ${({ theme }) => theme.colors.status.error};
  font-size: ${({ theme }) => theme.typography.size.caption};
`;
