import styled from 'styled-components';

export const FileContainer = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.spacing.xxs};
`;

export const FileLabel = styled.label`
  font-weight: ${({ theme }) => theme.typography.weight.medium};
`;

export const FileInput = styled.input`
  width: 100%;
  padding: ${({ theme }) => theme.spacing.xs};
  border: ${({ theme }) => theme.borders.thin} dashed
    ${({ theme }) => theme.colors.border.control};
  border-radius: ${({ theme }) => theme.radius.sm};
  color: ${({ theme }) => theme.colors.text.primary};
  font-size: ${({ theme }) => theme.typography.size.caption};
`;

export const FileHint = styled.p`
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: ${({ theme }) => theme.typography.size.caption};
`;

export const FileError = styled.p`
  color: ${({ theme }) => theme.colors.status.error};
  font-size: ${({ theme }) => theme.typography.size.caption};
`;
