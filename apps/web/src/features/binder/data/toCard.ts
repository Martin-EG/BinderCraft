import { cardSchema } from '@bindercraft/contracts';
import type { Card } from '@bindercraft/domain';

import type { PhotoColumns } from './toCardPhoto';
import { toCardPhoto } from './toCardPhoto';
import type { CatalogColumns } from './toCatalogReference';
import { toCatalogReference } from './toCatalogReference';

export const toCard = (row: CatalogColumns & PhotoColumns): Card =>
  cardSchema.parse({
    ...row,
    catalog: toCatalogReference(row),
    photo: toCardPhoto(row),
  });
