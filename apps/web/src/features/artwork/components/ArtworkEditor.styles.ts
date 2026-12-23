import styled from 'styled-components';

export const EditorLayout = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.spacing.xl};
  align-items: start;

  @media (min-width: ${({ theme }) => theme.breakpoints.tablet}) {
    grid-template-columns: minmax(0, 1fr) ${({ theme }) => theme.sizes.sidebar};
  }
`;

export const PreviewStage = styled.div`
  width: min(100%, ${({ theme }) => theme.sizes.form});
  justify-self: center;
`;

export const Controls = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: ${({ theme }) => theme.spacing.xl};

  @media (min-width: ${({ theme }) => theme.breakpoints.tablet}) {
    position: sticky;
    top: 0;
    max-height: 100dvh;
    /* The space inside keeps focus outlines visible at the clipped edges. */
    margin: ${({ theme }) => `-${theme.spacing.sm}`};
    padding: ${({ theme }) => theme.spacing.sm};
    overflow-y: auto;
    scrollbar-width: thin;
  }
`;

export const EditorTitle = styled.h1`
  font-size: ${({ theme }) => theme.typography.size.title};
`;

export const EditorSubtitle = styled.p`
  color: ${({ theme }) => theme.colors.text.secondary};
`;
