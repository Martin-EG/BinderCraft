import styled from 'styled-components';

export const DialogForm = styled.form`
  display: grid;
  gap: ${({ theme }) => theme.spacing.md};
`;

export const DialogActions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: ${({ theme }) => theme.spacing.xs};
`;
