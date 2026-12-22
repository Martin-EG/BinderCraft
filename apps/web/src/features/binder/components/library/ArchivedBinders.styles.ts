import styled from 'styled-components';

export const ArchiveDetails = styled.details`
  padding-top: ${({ theme }) => theme.spacing.md};
  border-top: ${({ theme }) => theme.borders.thin} solid
    ${({ theme }) => theme.colors.border.control};
`;

export const ArchiveSummary = styled.summary`
  width: fit-content;
  padding-block: ${({ theme }) => theme.spacing.sm};
  font-size: ${({ theme }) => theme.typography.size.subtitle};
  cursor: pointer;
`;

export const ArchiveContent = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.spacing.lg};
`;
