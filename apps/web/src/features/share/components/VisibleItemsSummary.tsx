import { useMessages } from '@i18n/useMessages';

import { useVisibleItems } from '../hooks/useVisibleItems';
import { ShareNote, VisibleList } from './ShareDialog.styles';

export const VisibleItemsSummary = () => {
  const messages = useMessages();
  const { artworks, cards, photos } = useVisibleItems();
  const items = [
    messages.share.visibleLayout,
    messages.share.visibleCards(cards),
    ...(photos > 0 ? [messages.share.visiblePhotos(photos)] : []),
    ...(artworks > 0 ? [messages.share.visibleArtworks(artworks)] : []),
  ];

  return (
    <>
      <p>{messages.share.visible}</p>
      <VisibleList>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </VisibleList>
      <ShareNote>{messages.share.hidden}</ShareNote>
    </>
  );
};
