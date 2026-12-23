import styled from 'styled-components';

export const BinderGrid = styled.ul`
  display: grid;
  grid-template-columns: repeat(
    auto-fill,
    minmax(min(100%, ${({ theme }) => theme.sizes.tile}), 1fr)
  );
  gap: ${({ theme }) => theme.spacing.xl};
  margin: 0;
  padding: 0;
  list-style: none;
`;

export const ArchiveStatus = styled.p`
  &:empty {
    position: absolute;
  }
`;

export const HeadingActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
`;
