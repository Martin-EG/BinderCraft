import { Fragment } from 'react';

import { Button, Dialog, DialogActions } from '@bindercraft/shared/ui';
import { PlacedCard } from '@features/cards/components/PlacedCard';
import { useCardLookup } from '@features/cards/hooks/useCardLookup';
import { useCardName } from '@features/cards/hooks/useCardName';
import { useCardPrice } from '@features/cards/hooks/useCardPrice';
import { hasEnglishImage } from '@features/catalog/data/hasEnglishImage';
import { useMessages } from '@i18n/useMessages';

import { Details, Facts, Picture } from './CardDetailsDialog.styles';

interface CardDetailsDialogProps {
  readonly cardId: string;
  readonly onClose: () => void;
  readonly place: string | null;
}

export const CardDetailsDialog = ({ cardId, onClose, place }: CardDetailsDialogProps) => {
  const messages = useMessages();
  const findCard = useCardLookup();
  const card = findCard(cardId);
  const name = useCardName()(cardId);
  const price = useCardPrice(cardId);
  const imageNote = hasEnglishImage(card) ? messages.cardDetails.englishImage : null;
  const facts = [
    { label: messages.cardDetails.game, value: card?.game },
    { label: messages.cardDetails.setName, value: card?.setName },
    { label: messages.cardDetails.number, value: card?.collectorNumber },
    { label: messages.cardDetails.place, value: place },
    { label: messages.cardDetails.price, value: price },
    { label: messages.cardDetails.image, value: imageNote },
  ];
  const factElements = facts
    .filter(({ value }) => Boolean(value))
    .map(({ label, value }) => (
      <Fragment key={label}>
        <dt>{label}</dt>
        <dd>{value}</dd>
      </Fragment>
    ));
  const factList = factElements.length > 0 ? <Facts>{factElements}</Facts> : null;

  return (
    <Dialog onClose={onClose} title={name}>
      <Details>
        <Picture>
          <PlacedCard cardId={cardId} />
        </Picture>
        {factList}
        <DialogActions>
          <Button onClick={onClose} variant="secondary">
            {messages.common.close}
          </Button>
        </DialogActions>
      </Details>
    </Dialog>
  );
};
