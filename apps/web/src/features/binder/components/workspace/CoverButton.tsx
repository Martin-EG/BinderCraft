import { Button } from '@bindercraft/shared/ui';
import { useWorkspaceBinder } from '@features/workspace/hooks/useWorkspaceBinder';
import { useMessages } from '@i18n/useMessages';

import { useCoverEditor } from '../../hooks/useCoverEditor';
import { CoverDialog } from '../cover/CoverDialog';

export const CoverButton = () => {
  const messages = useMessages();
  const { binder } = useWorkspaceBinder();
  const { close, isOpen, open, save } = useCoverEditor();
  const dialog = isOpen ? (
    <CoverDialog binder={binder} onCancel={close} onSave={save} />
  ) : null;

  return (
    <>
      <Button onClick={open} size="compact" variant="secondary">
        {messages.cover.action}
      </Button>
      {dialog}
    </>
  );
};
