import { useBinderArtwork } from '@features/artwork/hooks/useBinderArtwork';
import { useCardLookup } from '@features/binder/hooks/useCardLookup';
import { useWorkspaceBinder } from '@features/binder/hooks/useWorkspaceBinder';

import { countVisibleItems } from '../data/countVisibleItems';

export const useVisibleItems = () => {
  const { binder } = useWorkspaceBinder();
  const findCard = useCardLookup();
  const { getArtworks } = useBinderArtwork(binder.id);
  return countVisibleItems(binder, findCard, (faceId) => getArtworks(faceId).length);
};
