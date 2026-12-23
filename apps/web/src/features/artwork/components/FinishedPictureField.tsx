import { useState } from 'react';

import { ImageField } from '@features/images/components/ImageField';
import type { ImageErrorCode } from '@features/images/types/image';
import { useMessages } from '@i18n/useMessages';

import { PanelNote } from './Panel.styles';

interface FinishedPictureFieldProps {
  readonly error: ImageErrorCode | null;
  readonly isFull: boolean;
  readonly onAdd: (file: File) => Promise<boolean>;
  readonly onAdded: () => void;
}

export const FinishedPictureField = ({
  error,
  isFull,
  onAdd,
  onAdded,
}: FinishedPictureFieldProps) => {
  const messages = useMessages();
  const [hasTried, setHasTried] = useState(false);
  const add = async (file: File) => {
    const isAdded = await onAdd(file);
    setHasTried(true);
    if (isAdded) onAdded();
  };

  if (isFull) return <PanelNote>{messages.layers.limit}</PanelNote>;
  return (
    <>
      <ImageField
        error={hasTried ? error : null}
        isRepeatable
        label={messages.artPrompt.finished}
        onSelect={(file) => void add(file)}
      />
      <PanelNote>{messages.artPrompt.finishedNote}</PanelNote>
    </>
  );
};
