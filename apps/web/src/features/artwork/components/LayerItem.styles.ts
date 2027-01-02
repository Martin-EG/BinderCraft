import styled, { css } from 'styled-components';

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

interface BadgeProps {
  readonly $isVisible: boolean;
}

const badgeStyles = css<BadgeProps>`
  flex: none;
  width: ${({ theme }) => theme.sizes.controlCompact};
  height: ${({ theme }) => theme.sizes.controlCompact};
  border-radius: ${({ theme }) => theme.radius.xs};
  opacity: ${({ $isVisible, theme }) => ($isVisible ? 1 : theme.opacity.hidden)};
`;

export const LayerSwatch = styled.span.attrs<BadgeProps & { readonly $color?: string }>(
  ({ $color }) => ({ style: { backgroundColor: $color } }),
)`
  ${badgeStyles}
  display: grid;
  place-items: center;
  border: ${({ theme }) => theme.borders.thin} solid
    ${({ theme }) => theme.colors.border.default};
`;

export const LayerThumbnail = styled.img<BadgeProps>`
  ${badgeStyles}
  object-fit: cover;
`;

export const LayerName = styled.span`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;
