import { standardInsertProfile } from '@bindercraft/print';
import { useMessages } from '@i18n/useMessages';

import { getLowestPpi } from '../data/getLowestPpi';
import type { PrintDesign } from '../types/print';
import { AttentionNote, PanelNote } from './Panel.styles';

interface ResolutionNoteProps {
  readonly designs: readonly PrintDesign[];
}

export const ResolutionNote = ({ designs }: ResolutionNoteProps) => {
  const messages = useMessages();
  const ppi = getLowestPpi(designs);
  const { lowPageResolution, lowResolution, pageResolution, resolution } =
    messages.artwork;
  const isPage = designs.length > 1;

  if (ppi === Infinity) return <PanelNote>{messages.artwork.sharpOnly}</PanelNote>;
  if (ppi < standardInsertProfile.ppi) {
    const describeLow = isPage ? lowPageResolution : lowResolution;
    return <AttentionNote>{describeLow(ppi)}</AttentionNote>;
  }
  const describe = isPage ? pageResolution : resolution;
  return <PanelNote>{describe(ppi)}</PanelNote>;
};
