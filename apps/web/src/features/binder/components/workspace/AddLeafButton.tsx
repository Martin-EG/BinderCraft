import { Button } from '@bindercraft/shared/ui';
import { useMessages } from '@i18n/useMessages';

import { useLeafActions } from '../../hooks/useLeafActions';

interface AddLeafButtonProps {
  readonly onAdd?: () => void;
}

export const AddLeafButton = ({ onAdd }: AddLeafButtonProps) => {
  const messages = useMessages();
  const { addLeaf, canAdd } = useLeafActions();
  const capacityNotice = canAdd ? null : <span>{messages.workspace.leafFull}</span>;

  return (
    <>
      <Button
        disabled={!canAdd}
        onClick={() => {
          addLeaf();
          onAdd?.();
        }}
        variant="quiet"
      >
        {messages.workspace.addLeaf}
      </Button>
      {capacityNotice}
    </>
  );
};
