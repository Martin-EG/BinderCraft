import styled from 'styled-components';

export const ShareContent = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.spacing.md};
`;

export const ShareActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing.xs};
`;

export const ShareNote = styled.p`
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: ${({ theme }) => theme.typography.size.caption};
`;

export const VisibleList = styled.ul`
  display: grid;
  gap: ${({ theme }) => theme.spacing.xxs};
  margin: 0;
  padding-inline-start: ${({ theme }) => theme.spacing.md};
`;
