import styled from 'styled-components';

export const Results = styled.section`
  display: grid;
  justify-items: start;
  gap: ${({ theme }) => theme.spacing.md};
`;

export const ReportText = styled.textarea`
  width: 100%;
  min-height: ${({ theme }) => theme.sizes.thumbnail};
  padding: ${({ theme }) => theme.spacing.sm};
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.colors.surface.muted};
  color: ${({ theme }) => theme.colors.text.primary};
  font-size: ${({ theme }) => theme.typography.size.caption};
`;
