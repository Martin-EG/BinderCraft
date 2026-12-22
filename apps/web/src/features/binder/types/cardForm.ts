import type { Card } from '@bindercraft/domain';
import type { ArtworkImage, FramingPercent } from '@features/artwork/types/artwork';

export type CardDetails = Pick<Card, 'collectorNumber' | 'name' | 'setName'> & {
  readonly game: string;
};

export type PhotoChange =
  | { readonly type: 'keep' }
  | { readonly type: 'remove' }
  | {
      readonly type: 'replace';
      readonly framing: FramingPercent;
      readonly image: ArtworkImage;
    };
