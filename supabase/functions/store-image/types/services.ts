import type { CheckedImage } from '@bindercraft/images';

export interface StoreServices {
  readonly getUserId: (token: string) => Promise<string | null>;
  readonly hasSpace: (token: string) => Promise<boolean>;
  readonly store: (path: string, image: CheckedImage) => Promise<void>;
}
