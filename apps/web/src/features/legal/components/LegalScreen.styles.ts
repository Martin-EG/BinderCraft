import styled from 'styled-components';

export const LegalArticle = styled.article`
  display: grid;
  gap: ${({ theme }) => theme.spacing.lg};
  max-width: ${({ theme }) => theme.sizes.form};
  overflow-wrap: anywhere;
`;

export const LegalBlock = styled.section`
  display: grid;
  gap: ${({ theme }) => theme.spacing.sm};
`;

export const LegalNote = styled.p`
  color: ${({ theme }) => theme.colors.text.secondary};
`;
