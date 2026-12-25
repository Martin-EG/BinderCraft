import styled, { css } from 'styled-components';

interface PanelProps {
  readonly $height: 'content' | 'expanded' | 'half';
  readonly $isOpen: boolean;
}

const availableHeight = css`calc(100dvh - var(--sheet-inset))`;

const heightStyles = {
  content: css`
    max-height: min(${({ theme }) => theme.sizes.sheetExpanded}, ${availableHeight});
  `,
  expanded: css`
    height: min(${({ theme }) => theme.sizes.sheetExpanded}, ${availableHeight});
  `,
  half: css`
    height: min(${({ theme }) => theme.sizes.sheet}, ${availableHeight});
  `,
};

const closedStyles = css`
  visibility: hidden;
  transform: translateY(100%);
`;

export const Panel = styled.section<PanelProps>`
  position: fixed;
  z-index: 1;
  right: 0;
  bottom: var(--sheet-inset);
  left: 0;
  display: flex;
  flex-direction: column;
  max-width: ${({ theme }) => theme.sizes.form};
  margin-inline: auto;
  border: ${({ theme }) => theme.borders.thin} solid
    ${({ theme }) => theme.colors.border.default};
  border-bottom: 0;
  border-radius: ${({ theme }) => `${theme.radius.lg} ${theme.radius.lg} 0 0`};
  background: ${({ theme }) => theme.colors.surface.default};
  box-shadow: ${({ theme }) => theme.shadows.dialog};
  color: ${({ theme }) => theme.colors.text.primary};
  transform: translateY(var(--sheet-drag, 0));
  transition-duration: ${({ theme }) => theme.motion.duration.regular};
  transition-property: height, transform, visibility;
  transition-timing-function: ${({ theme }) => theme.motion.easing.standard};

  &:focus {
    outline: none;
  }

  &[data-dragging] {
    transition: none;
  }

  ${({ $height }) => heightStyles[$height]}
  ${({ $isOpen }) => ($isOpen ? null : closedStyles)}
`;

export const Header = styled.div`
  position: relative;
  display: flex;
  flex: none;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xxs};
  padding: ${({ theme }) =>
    `${theme.spacing.sm} ${theme.spacing.xs} ${theme.spacing.xxs} ${theme.spacing.md}`};
  cursor: grab;
  touch-action: none;

  &::before {
    position: absolute;
    top: ${({ theme }) => theme.spacing.xxs};
    left: 50%;
    width: ${({ theme }) => theme.spacing.xxl};
    height: ${({ theme }) => theme.spacing.xxs};
    border-radius: ${({ theme }) => theme.radius.round};
    background: ${({ theme }) => theme.colors.border.control};
    content: '';
    transform: translateX(-50%);
  }
`;

export const Title = styled.h2`
  flex: 1;
  min-width: 0;
  font-size: ${({ theme }) => theme.typography.size.body};
`;

export const Body = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  padding: ${({ theme }) =>
    `${theme.spacing.xxs} ${theme.spacing.md} ${theme.spacing.md}`};
  overflow-y: auto;
  overscroll-behavior: contain;
`;
