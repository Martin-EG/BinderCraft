import type { ArtworkFraming, SizeMm } from '@bindercraft/geometry';
import { getCoverRect, getEffectivePpi } from '@bindercraft/geometry';
import { standardInsertProfile } from '@bindercraft/print';
import { messages } from '@i18n/messages';

import { AttentionNote, PanelNote } from './Panel.styles';

interface ResolutionNoteProps {
  readonly framing: ArtworkFraming;
  readonly masterMm: SizeMm;
  readonly source: Pick<ImageBitmap, 'width' | 'height'>;
}

export const ResolutionNote = ({ framing, masterMm, source }: ResolutionNoteProps) => {
  const printedWidth = getCoverRect(source, masterMm, framing).width;
  const effectivePpi = getEffectivePpi(source.width, printedWidth);

  if (effectivePpi < standardInsertProfile.ppi) {
    return <AttentionNote>{messages.artwork.lowResolution(effectivePpi)}</AttentionNote>;
  }
  return <PanelNote>{messages.artwork.resolution(effectivePpi)}</PanelNote>;
};
