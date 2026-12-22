import styled from 'styled-components';

export const DesignList = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing.sm};
  margin: 0;
  padding: 0;
  list-style: none;
`;

export const DesignButton = styled.button`
  display: grid;
  justify-items: center;
  gap: ${({ theme }) => theme.spacing.xxs};
  padding: ${({ theme }) => theme.spacing.xs};
  border: ${({ theme }) => theme.borders.thick} solid
    ${({ theme }) => theme.colors.border.default};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.surface.default};
  color: ${({ theme }) => theme.colors.text.primary};
  font-size: ${({ theme }) => theme.typography.size.caption};
  cursor: pointer;

  &:hover {
    border-color: ${({ theme }) => theme.colors.border.control};
  }

  &[aria-current='true'] {
    border-color: ${({ theme }) => theme.colors.interactive.primary};
  }
`;

export const DesignThumbnail = styled.img`
  width: ${({ theme }) => theme.sizes.thumbnail};
  height: ${({ theme }) => theme.sizes.thumbnail};
  border-radius: ${({ theme }) => theme.radius.sm};
  object-fit: cover;
`;
