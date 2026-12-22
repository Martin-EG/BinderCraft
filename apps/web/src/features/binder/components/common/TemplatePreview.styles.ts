import styled from 'styled-components';

export const PreviewPage = styled.span<{ readonly $columns: number }>`
  display: grid;
  grid-template-columns: repeat(${({ $columns }) => $columns}, 1fr);
  gap: ${({ theme }) => theme.spacing.xxs};
  width: 100%;
  min-width: ${({ theme }) => theme.spacing.xxxl};
  padding: ${({ theme }) => theme.spacing.xs};
  border-radius: ${({ theme }) => theme.radius.xs};
  background: ${({ theme }) => theme.colors.binder.page};
`;

export const PreviewPocket = styled.span`
  aspect-ratio: 5 / 7;
  border: ${({ theme }) => theme.borders.thin} solid
    ${({ theme }) => theme.colors.binder.pocketBorder};
  border-radius: ${({ theme }) => theme.borders.thick};
  background: ${({ theme }) => theme.colors.binder.pocket};
`;
