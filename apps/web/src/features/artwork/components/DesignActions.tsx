import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Button, ConfirmDialog, Notice } from '@bindercraft/shared/ui';
import { SaveErrorNotice } from '@features/common/components/SaveErrorNotice';
import { useMessages } from '@i18n/useMessages';

import type { useDesignSaving } from '../hooks/useDesignSaving';
import { Panel, PanelNote, PanelTitle } from './Panel.styles';

interface DesignActionsProps {
  readonly binderHref: string;
  readonly saving: ReturnType<typeof useDesignSaving>;
}

export const DesignActions = ({ binderHref, saving }: DesignActionsProps) => {
  const messages = useMessages();
  const router = useRouter();
  const [isConfirming, setIsConfirming] = useState(false);
  const isBusy = saving.isSaving || saving.isRemoving;

  const getStatus = (): string => {
    if (saving.canSave) return messages.artwork.unsaved;
    return saving.isSaved && !saving.isChanged
      ? messages.artwork.saved
      : messages.artwork.saveHint;
  };

  const getError = (): string | null => {
    if (saving.hasConflict) return messages.artwork.saveConflict;
    return saving.hasRemoveError ? messages.artwork.removeError : null;
  };

  const removeDesign = async () => {
    setIsConfirming(false);
    try {
      await saving.remove();
      router.push(binderHref);
    } catch {
      // The hook exposes this failure through hasRemoveError.
    }
  };

  const error = getError();
  const errorNotice = error ? (
    <Notice role="alert">{error}</Notice>
  ) : (
    <SaveErrorNotice error={saving.saveError} fallback={messages.artwork.saveError} />
  );
  const removeButton = saving.isSaved ? (
    <Button
      disabled={isBusy}
      isLoading={saving.isRemoving}
      onClick={() => setIsConfirming(true)}
      variant="quiet"
    >
      {messages.artwork.remove}
    </Button>
  ) : null;
  const confirmation = isConfirming ? (
    <ConfirmDialog
      cancelLabel={messages.common.cancel}
      confirmLabel={messages.common.delete}
      confirmVariant="danger"
      description={messages.artwork.removeDescription}
      onCancel={() => setIsConfirming(false)}
      onConfirm={() => void removeDesign()}
      title={messages.artwork.removeTitle}
    />
  ) : null;

  return (
    <Panel aria-label={messages.artwork.saveTitle}>
      <PanelTitle>{messages.artwork.saveTitle}</PanelTitle>
      <PanelNote>{messages.artwork.savePrivacy}</PanelNote>
      <p role="status">{getStatus()}</p>
      {errorNotice}
      <Button
        disabled={!saving.canSave || isBusy}
        isLoading={saving.isSaving}
        onClick={saving.save}
      >
        {messages.artwork.save}
      </Button>
      {removeButton}
      {confirmation}
    </Panel>
  );
};
