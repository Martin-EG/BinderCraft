import styled from 'styled-components';

export const ConfirmDescription = styled.p`
  color: ${({ theme }) => theme.colors.text.secondary};
`;

export const ConfirmActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: ${({ theme }) => theme.spacing.xs};
  margin-top: ${({ theme }) => theme.spacing.lg};
`;
