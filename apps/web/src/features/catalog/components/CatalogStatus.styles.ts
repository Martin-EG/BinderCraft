import styled from 'styled-components';

export const StatusError = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.spacing.xs};
  justify-items: start;
  padding: ${({ theme }) => theme.spacing.sm};
  border-radius: ${({ theme }) => theme.radius.sm};
  background: ${({ theme }) => theme.colors.status.errorSurface};
  color: ${({ theme }) => theme.colors.status.error};
`;
