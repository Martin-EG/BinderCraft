import type { Card } from '@bindercraft/domain';
import { cardRepository } from '@features/cards/data/cardRepository';
import { discardAsset } from '@features/images/data/discardAsset';

import type { CardDetails, PhotoChange } from '../types/cardForm';
import { uploadCardPhoto } from './uploadCardPhoto';

interface SaveCardInput {
  readonly card: Card | null;
  readonly details: CardDetails;
  readonly id: string;
  readonly photo: PhotoChange;
}

export const saveCard = async ({
  card,
  details,
  id,
  photo: change,
}: SaveCardInput): Promise<Card> => {
  const getPhoto = () => {
    if (change.type === 'replace') return uploadCardPhoto(change.image, change.framing);
    return change.type === 'keep' ? card?.photo : undefined;
  };
  const photo = await getPhoto();
  if (!card) return cardRepository.save({ ...details, id, photo });

  const updated = await cardRepository.update({ ...card, ...details, photo });
  if (card.photo && card.photo.assetId !== photo?.assetId) {
    await discardAsset(card.photo.assetId);
  }
  return updated;
};
