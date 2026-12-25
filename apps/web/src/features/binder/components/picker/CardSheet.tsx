import { Sheet } from '@bindercraft/shared/ui';
import { useMessages } from '@i18n/useMessages';

import { usePickerTarget } from '../../hooks/usePickerTarget';
import { useTargetLabel } from '../../hooks/useTargetLabel';
import { CardPicker } from './CardPicker';
import { SheetSpace } from './CardSheet.styles';

export const CardSheet = () => {
  const messages = useMessages();
  const { close, isOpen } = usePickerTarget();
  const targetLabel = useTargetLabel();
  // The space lets the last pockets scroll above the sheet.
  const space = isOpen ? <SheetSpace /> : null;

  return (
    <>
      {space}
      <Sheet
        closeLabel={messages.common.close}
        expansion={{
          collapseLabel: messages.cards.collapse,
          expandLabel: messages.cards.expand,
        }}
        isOpen={isOpen}
        onClose={close}
        title={targetLabel ?? messages.cards.title}
      >
        <CardPicker isCompact />
      </Sheet>
    </>
  );
};
