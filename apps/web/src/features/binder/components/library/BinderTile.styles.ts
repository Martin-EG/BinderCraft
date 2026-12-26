import Link from 'next/link';
import styled from 'styled-components';

export const Tile = styled.article`
  display: grid;
  gap: ${({ theme }) => theme.spacing.sm};
`;

export const CoverLink = styled(Link)`
  display: block;
  border-radius: ${({ theme }) =>
    `${theme.radius.xs} ${theme.radius.lg} ${theme.radius.lg} ${theme.radius.xs}`};
  transition: transform ${({ theme }) => theme.motion.duration.regular}
    ${({ theme }) => theme.motion.easing.standard};

  &:hover {
    transform: translateY(calc(-1 * ${({ theme }) => theme.spacing.xxs}));
  }
`;

export const TileName = styled.h2`
  overflow-wrap: anywhere;
  font-size: ${({ theme }) => theme.typography.size.subtitle};
`;

export const TileSummary = styled.p`
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: ${({ theme }) => theme.typography.size.caption};
`;

export const TileActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing.xxs};
  margin-left: calc(-1 * ${({ theme }) => theme.spacing.sm});
`;
