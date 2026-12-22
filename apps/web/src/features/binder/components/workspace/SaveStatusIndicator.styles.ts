import styled from 'styled-components';

export const StatusText = styled.p<{ readonly $needsAttention: boolean }>`
  color: ${({ $needsAttention, theme }) =>
    $needsAttention ? theme.colors.status.attention : theme.colors.text.secondary};
  font-size: ${({ theme }) => theme.typography.size.caption};
`;
