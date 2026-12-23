import { useCopyText } from '@bindercraft/shared/clipboard';
import { Button, TextAreaField } from '@bindercraft/shared/ui';
import type { Messages } from '@i18n/types/messages';
import { useMessages } from '@i18n/useMessages';

import { downloadFile } from '../data/downloadFile';
import { LayerActions } from './LayerSettingsPanel.styles';
import { PanelNote } from './Panel.styles';

interface ArtPromptResultProps {
  readonly attachment: 'page' | 'photo' | null;
  readonly text: string;
}

const PROMPT_ROWS = 8;
const getCopyMessages = (messages: Messages) => ({
  idle: '',
  copied: messages.artPrompt.copied,
  failed: messages.artPrompt.copyFailed,
});

export const ArtPromptResult = ({ attachment, text }: ArtPromptResultProps) => {
  const messages = useMessages();
  const { copy, status } = useCopyText(text);
  const steps = messages.artPrompt.steps[attachment ?? 'none'];
  const download = () =>
    downloadFile({
      bytes: new TextEncoder().encode(text),
      mimeType: 'text/plain;charset=utf-8',
      name: 'bindercraft-art-prompt.txt',
    });

  return (
    <>
      <TextAreaField
        label={messages.artPrompt.result}
        onFocus={(event) => event.target.select()}
        readOnly
        rows={PROMPT_ROWS}
        value={text}
      />
      <LayerActions>
        <Button onClick={() => void copy()}>{messages.artPrompt.copy}</Button>
        <Button onClick={download} variant="secondary">
          {messages.artPrompt.download}
        </Button>
      </LayerActions>
      <PanelNote role="status">{getCopyMessages(messages)[status]}</PanelNote>
      <PanelNote>{steps}</PanelNote>
      <PanelNote>{messages.artPrompt.privacy}</PanelNote>
    </>
  );
};
