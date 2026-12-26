import type { RectMm, SizeMm } from '@bindercraft/geometry';
import { centerRect } from '@bindercraft/geometry';
import { cardSlot } from '@features/cards/data/cardSlot';

interface CoverContent {
  readonly hasCard: boolean;
  readonly hasTitle: boolean;
}

interface CoverLayout {
  readonly card: RectMm | null;
  readonly hinge: RectMm;
  readonly title: RectMm | null;
}

const HINGE_SHARE = 0.07;
const MARGIN_SHARE = 0.07;
const TITLE_SHARE = 0.16;

const fitCard = (area: RectMm): RectMm => {
  const scale = Math.min(area.width / cardSlot.width, area.height / cardSlot.height);
  const size = { width: cardSlot.width * scale, height: cardSlot.height * scale };
  return centerRect(size, area);
};

export const getCoverLayout = (
  { height, width }: SizeMm,
  { hasCard, hasTitle }: CoverContent,
): CoverLayout => {
  const hinge = { x: 0, y: 0, width: width * HINGE_SHARE, height };
  const margin = width * MARGIN_SHARE;
  const area = {
    x: hinge.width + margin,
    y: margin,
    width: width - hinge.width - margin * 2,
    height: height - margin * 2,
  };
  if (!hasCard) return { card: null, hinge, title: hasTitle ? area : null };
  if (!hasTitle) return { card: fitCard(area), hinge, title: null };

  const titleHeight = height * TITLE_SHARE;
  const cardHeight = area.height - titleHeight - margin / 2;
  return {
    card: fitCard({ ...area, height: cardHeight }),
    hinge,
    title: { ...area, y: height - margin - titleHeight, height: titleHeight },
  };
};
