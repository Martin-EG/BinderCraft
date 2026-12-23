import type { Binder, Card } from '@bindercraft/domain';
import type { FaceDesign } from '@features/artwork/types/design';

export type ShareStatus = 'none' | 'on' | 'off';

export interface ShareRepository {
  readonly createToken: (binderId: string) => Promise<string>;
  readonly getStatus: (binderId: string) => Promise<ShareStatus>;
  readonly setActive: (binderId: string, isActive: boolean) => Promise<void>;
}

export interface SharedBinder {
  readonly binder: Binder;
  readonly cards: readonly Card[];
  readonly designs: readonly FaceDesign[];
  readonly previewUrls: Readonly<Record<string, string>>;
}

export interface VisibleItems {
  readonly artworks: number;
  readonly cards: number;
  readonly photos: number;
}
