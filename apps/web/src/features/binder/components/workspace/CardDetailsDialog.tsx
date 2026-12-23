import { Fragment } from 'react';

import { Button, Dialog } from '@bindercraft/shared/ui';
import { useMessages } from '@i18n/useMessages';

import { useCardLookup } from '../../hooks/useCardLookup';
import { useCardName } from '../../hooks/useCardName';
import { DialogActions } from '../common/DialogForm.styles';
import { PlacedCard } from '../common/PlacedCard';
import { Details, Facts, Picture } from './CardDetailsDialog.styles';

interface CardDetailsDialogProps {
  readonly cardId: string;
  readonly onClose: () => void;
  readonly place: string | null;
}

export const CardDetailsDialog = ({ cardId, onClose, place }: CardDetailsDialogProps) => {
  const messages = useMessages();
  const card = useCardLookup()(cardId);
  const name = useCardName()(cardId);
  const facts = [
    { label: messages.cardDetails.game, value: card?.game },
    { label: messages.cardDetails.setName, value: card?.setName },
    { label: messages.cardDetails.number, value: card?.collectorNumber },
    { label: messages.cardDetails.place, value: place },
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
