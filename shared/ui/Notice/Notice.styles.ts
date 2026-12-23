import styled from 'styled-components';

export const Notice = styled.p`
  padding: ${({ theme }) => theme.spacing.sm};
  border-radius: ${({ theme }) => theme.radius.sm};
  background: ${({ theme }) => theme.colors.status.errorSurface};
  color: ${({ theme }) => theme.colors.status.error};
`;
