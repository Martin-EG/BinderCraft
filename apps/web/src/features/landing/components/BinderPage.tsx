import { useId } from 'react';

import { HALF_WIDTH, PAGE, POCKET, pocketAreas } from '../data/binderPage';
import type { PageSide, PocketCardLook } from '../types/art';
import { PageSheet, PageSvg, Pocket, PocketEdge, PocketSheen } from './BinderPage.styles';
import { LandscapeScene } from './LandscapeScene';
import { PocketCard } from './PocketCard';

interface BinderPageProps {
  readonly cards: readonly (PocketCardLook | null)[];
  readonly hasLandscape?: boolean;
  readonly side: PageSide;
}

const SHEEN = 'M34 0H48L20 88H6Z';

export const BinderPage = ({ cards, hasLandscape = false, side }: BinderPageProps) => {
  const clipId = `${useId()}-pockets`;
  const pageStart = side === 'left' ? 0 : HALF_WIDTH - PAGE.width;
  const sceneStart = side === 'left' ? 0 : -PAGE.width - 2 * pageStart;
  const pockets = pocketAreas.map(({ key, x, y }) => (
    <Pocket {...POCKET} key={key} rx={2.5} x={x} y={y} />
  ));
  const landscape = hasLandscape ? (
    <g clipPath={`url(#${clipId})`}>
      <g transform={`translate(${sceneStart} 0)`}>
        <LandscapeScene />
      </g>
    </g>
  ) : null;
  const cardElements = pocketAreas.map(({ key, x, y }, index) => {
    const card = cards[index];
    return card ? <PocketCard {...card} key={key} x={x} y={y} /> : null;
  });
  const coverings = pocketAreas.map(({ key, x, y }) => (
    <g key={key} transform={`translate(${x} ${y})`}>
      <PocketSheen d={SHEEN} />
      <PocketEdge {...POCKET} rx={2.5} />
    </g>
  ));

  return (
    <PageSvg aria-hidden="true" viewBox={`0 0 ${HALF_WIDTH} ${PAGE.height}`}>
      <clipPath id={clipId}>
        {pocketAreas.map(({ key, x, y }) => (
          <rect {...POCKET} key={key} rx={2.5} x={x} y={y} />
        ))}
      </clipPath>
      <g transform={`translate(${pageStart} 0)`}>
        <PageSheet {...PAGE} rx={4} />
        {pockets}
        {landscape}
        {cardElements}
        {coverings}
      </g>
    </PageSvg>
  );
};
