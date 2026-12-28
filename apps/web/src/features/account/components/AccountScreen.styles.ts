import styled from 'styled-components';

export const AccountSection = styled.section`
  display: grid;
  justify-items: start;
  gap: ${({ theme }) => theme.spacing.md};
  max-width: ${({ theme }) => theme.sizes.form};
`;

export const AccountEmail = styled.p`
  overflow-wrap: anywhere;
`;
