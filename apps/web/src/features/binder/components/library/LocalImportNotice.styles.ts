import styled from 'styled-components';

export const ImportPanel = styled.section`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.md};
  padding: ${({ theme }) => theme.spacing.md};
  border: ${({ theme }) => theme.borders.thin} solid
    ${({ theme }) => theme.colors.border.control};
  border-radius: ${({ theme }) => theme.radius.md};
`;

export const ImportTitle = styled.h2`
  font-size: ${({ theme }) => theme.typography.size.subtitle};
`;
