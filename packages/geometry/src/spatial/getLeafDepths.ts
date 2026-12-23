import type { LeafDepths, LeafProfile } from '../types/spatial';

const PAGE_MM = 0.1;
const POCKET_MM = 0.3;
const FILM_GAP_MM = 0.1;

export const CARD_THICKNESS_MM = 0.4;

export const getLeafDepths = ({
  protector,
}: Pick<LeafProfile, 'protector'>): LeafDepths => {
  const contentThickness = protector?.thickness ?? CARD_THICKNESS_MM;
  const highlight = POCKET_MM + contentThickness + FILM_GAP_MM;

  return {
    card: POCKET_MM + (contentThickness - CARD_THICKNESS_MM) / 2,
    highlight,
    page: PAGE_MM,
    protector: POCKET_MM,
    sleeve: highlight + FILM_GAP_MM,
  };
};
