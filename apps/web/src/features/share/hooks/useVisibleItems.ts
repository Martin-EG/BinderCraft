import { useBinderArtwork } from '@features/artwork/hooks/useBinderArtwork';
import { useWorkspaceBinder } from '@features/binder/hooks/useWorkspaceBinder';
import { useCardLookup } from '@features/cards/hooks/useCardLookup';

import { countVisibleItems } from '../data/countVisibleItems';

export const useVisibleItems = () => {
  const { binder } = useWorkspaceBinder();
  const findCard = useCardLookup();
  const { getArtworks } = useBinderArtwork(binder.id);
  return countVisibleItems(binder, findCard, (faceId) => getArtworks(faceId).length);
};
