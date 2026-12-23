import { useCopyText } from '@bindercraft/shared/clipboard';
import { Button, TextAreaField } from '@bindercraft/shared/ui';
import { messages } from '@i18n/messages';

import { downloadFile } from '../data/downloadFile';
import { LayerActions } from './LayerSettingsPanel.styles';
import { PanelNote } from './Panel.styles';

interface ArtPromptResultProps {
  readonly hasCard: boolean;
  readonly text: string;
}

const PROMPT_ROWS = 8;
const copyMessages = {
  idle: '',
  copied: messages.artPrompt.copied,
  failed: messages.artPrompt.copyFailed,
};

export const ArtPromptResult = ({ hasCard, text }: ArtPromptResultProps) => {
  const { copy, status } = useCopyText(text);
  const steps = hasCard ? messages.artPrompt.cardSteps : messages.artPrompt.steps;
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
      <PanelNote role="status">{copyMessages[status]}</PanelNote>
      <PanelNote>{steps}</PanelNote>
      <PanelNote>{messages.artPrompt.privacy}</PanelNote>
    </>
  );
};
