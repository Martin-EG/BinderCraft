import styled from 'styled-components';

export const Details = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.spacing.md};
`;

export const Picture = styled.div`
  position: relative;
  justify-self: center;
  width: ${({ theme }) => theme.sizes.cardPreview};
  aspect-ratio: 63 / 88;
  container-type: inline-size;
`;

export const Facts = styled.dl`
  display: grid;
  grid-template-columns: auto 1fr;
  gap: ${({ theme }) => `${theme.spacing.xs} ${theme.spacing.md}`};
  margin: 0;

  & > dt {
    color: ${({ theme }) => theme.colors.text.secondary};
  }

  & > dd {
    margin: 0;
    overflow-wrap: anywhere;
  }
`;
