import styled from 'styled-components';

export const LayerRow = styled.li`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xxs};
`;

export const LayerButton = styled.button`
  display: flex;
  flex: 1;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
  min-width: 0;
  padding: ${({ theme }) => theme.spacing.xxs};
  border: ${({ theme }) => theme.borders.thick} solid
    ${({ theme }) => theme.colors.border.default};
  border-radius: ${({ theme }) => theme.radius.sm};
  background: ${({ theme }) => theme.colors.surface.default};
  color: ${({ theme }) => theme.colors.text.primary};
  font-size: ${({ theme }) => theme.typography.size.caption};
  text-align: start;
  cursor: pointer;

  &:hover {
    border-color: ${({ theme }) => theme.colors.border.control};
  }

  &[aria-pressed='true'] {
    border-color: ${({ theme }) => theme.colors.interactive.primary};
  }
`;

export const LayerThumbnail = styled.img<{ readonly $isVisible: boolean }>`
  flex: none;
  width: ${({ theme }) => theme.sizes.controlCompact};
  height: ${({ theme }) => theme.sizes.controlCompact};
  border-radius: ${({ theme }) => theme.radius.xs};
  opacity: ${({ $isVisible }) => ($isVisible ? 1 : 0.4)};
  object-fit: cover;
`;

export const LayerName = styled.span`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;
