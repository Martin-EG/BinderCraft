import type { GapMode } from '@bindercraft/print';
import { ChoiceGroup } from '@bindercraft/shared/ui';
import { messages } from '@i18n/messages';

import type { FramingPercent, ImageErrorCode } from '../types/artwork';
import { FramingFields } from './FramingFields';
import { ImageField } from './ImageField';
import { Panel } from './Panel.styles';

interface ImageControlsProps {
  readonly error: ImageErrorCode | null;
  readonly framing: FramingPercent;
  readonly gapMode: GapMode;
  readonly hasImage: boolean;
  readonly onFramingChange: (framing: FramingPercent) => void;
  readonly onGapModeChange: (gapMode: GapMode) => void;
  readonly onSelectFile: (file: File) => void;
}

const gapChoices = (['compensated', 'continuous'] as const).map((value) => ({
  value,
  ...messages.artwork.gapModes[value],
}));

export const ImageControls = ({
  error,
  framing,
  gapMode,
  hasImage,
  onFramingChange,
  onGapModeChange,
  onSelectFile,
}: ImageControlsProps) => (
  <Panel>
    <ImageField error={error} label={messages.artwork.image} onSelect={onSelectFile} />
    <FramingFields disabled={!hasImage} framing={framing} onChange={onFramingChange} />
    <ChoiceGroup
      choices={gapChoices}
      legend={messages.artwork.gap}
      onChange={onGapModeChange}
      value={gapMode}
    />
  </Panel>
);
