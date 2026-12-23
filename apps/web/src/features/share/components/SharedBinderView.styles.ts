import styled from 'styled-components';

export const ReadOnlyNote = styled.p`
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: ${({ theme }) => theme.typography.size.caption};
`;
