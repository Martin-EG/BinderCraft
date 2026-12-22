import styled from 'styled-components';

export const Panel = styled.section`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: ${({ theme }) => theme.spacing.md};
`;

export const PanelTitle = styled.h2`
  font-size: ${({ theme }) => theme.typography.size.subtitle};
`;

export const PanelNote = styled.p`
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: ${({ theme }) => theme.typography.size.caption};
`;

export const AttentionNote = styled(PanelNote)`
  color: ${({ theme }) => theme.colors.status.attention};
`;
