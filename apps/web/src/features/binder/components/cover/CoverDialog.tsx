import { useState } from 'react';

import type { Binder, CoverDesign } from '@bindercraft/domain';
import { getCoverCardId, setCover } from '@bindercraft/domain';
import { Button, ChoiceGroup, Dialog, DialogForm } from '@bindercraft/shared/ui';
import { useMessages } from '@i18n/useMessages';

import { CoverCardField } from './CoverCardField';
import { CoverColorField } from './CoverColorField';
import { CoverPreview, StickyActions } from './CoverDialog.styles';
import { CoverFace } from './CoverFace';

interface CoverDialogProps {
  readonly binder: Binder;
  readonly onCancel: () => void;
  readonly onSave: (cover: CoverDesign) => void;
}

export const CoverDialog = ({ binder, onCancel, onSave }: CoverDialogProps) => {
  const messages = useMessages();
  const [cover, setDraft] = useState<CoverDesign>({
    coverCardId: getCoverCardId(binder),
    coverColor: binder.coverColor,
    hasCoverTitle: binder.hasCoverTitle,
  });
  const change = (changes: Partial<CoverDesign>) => setDraft({ ...cover, ...changes });
  const titleChoices = [
    { value: 'shown', label: messages.cover.showTitle },
    { value: 'hidden', label: messages.cover.hideTitle },
  ] as const;

  return (
    <Dialog onClose={onCancel} title={messages.cover.title}>
      <DialogForm
        onSubmit={(event) => {
          event.preventDefault();
          onSave(cover);
        }}
      >
        <CoverPreview>
          <CoverFace binder={setCover(binder, cover)} />
        </CoverPreview>
        <CoverColorField
          onChange={(coverColor) => change({ coverColor })}
          value={cover.coverColor}
        />
        <ChoiceGroup
          choices={titleChoices}
          legend={messages.create.name}
          onChange={(choice) => change({ hasCoverTitle: choice === 'shown' })}
          value={cover.hasCoverTitle ? 'shown' : 'hidden'}
        />
        <CoverCardField
          binder={binder}
          onChange={(coverCardId) => change({ coverCardId })}
          value={cover.coverCardId}
        />
        <StickyActions>
          <Button onClick={onCancel} variant="secondary">
            {messages.common.cancel}
          </Button>
          <Button type="submit">{messages.common.save}</Button>
        </StickyActions>
      </DialogForm>
    </Dialog>
  );
};
