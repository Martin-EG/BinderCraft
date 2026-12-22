import styled from 'styled-components';

export const PhotoNote = styled.p`
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: ${({ theme }) => theme.typography.size.caption};
`;
