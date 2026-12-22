import styled from 'styled-components';

export const ItemButton = styled.button`
  display: flex;
  gap: ${({ theme }) => theme.spacing.sm};
  align-items: center;
  width: 100%;
  min-height: ${({ theme }) => theme.sizes.control};
  padding: ${({ theme }) => `${theme.spacing.xs} ${theme.spacing.sm}`};
  border: ${({ theme }) => theme.borders.thick} solid transparent;
  border-radius: ${({ theme }) => theme.radius.sm};
  background: ${({ theme }) => theme.colors.surface.default};
  color: ${({ theme }) => theme.colors.text.primary};
  text-align: left;
  cursor: grab;

  &:hover {
    background: ${({ theme }) => theme.colors.interactive.quietHover};
  }

  &[aria-pressed='true'] {
    border-color: ${({ theme }) => theme.colors.interactive.primary};
  }
`;

export const Thumbnail = styled.span`
  position: relative;
  flex: none;
  height: ${({ theme }) => theme.sizes.thumbnail};
  aspect-ratio: 63 / 88;
  border-radius: ${({ theme }) => theme.radius.xs};
  background: ${({ theme }) => theme.colors.shadow.soft};
`;

export const ItemText = styled.span`
  display: grid;
  min-width: 0;
`;

export const ItemName = styled.span`
  overflow-wrap: anywhere;
  font-weight: ${({ theme }) => theme.typography.weight.medium};
`;

export const ItemDetail = styled.span`
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: ${({ theme }) => theme.typography.size.caption};
`;
