import type { GapMode } from '@bindercraft/print';
import { ChoiceGroup, FileField, RangeField } from '@bindercraft/shared/ui';
import { messages } from '@i18n/messages';

import type { FramingPercent, ImageErrorCode } from '../types/artwork';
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

const framingFields = [
  { key: 'zoom', label: messages.artwork.zoom, min: 100, max: 400 },
  { key: 'horizontal', label: messages.artwork.horizontal, min: 0, max: 100 },
  { key: 'vertical', label: messages.artwork.vertical, min: 0, max: 100 },
] as const;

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
    <FileField
      accept="image/jpeg,image/png,image/webp"
      browseLabel={messages.artwork.imageBrowse}
      dropLabel={messages.artwork.imageDrop}
      error={error ? messages.artwork.imageErrors[error] : undefined}
      hint={messages.artwork.imageHint}
      label={messages.artwork.image}
      onSelect={onSelectFile}
      separatorLabel={messages.artwork.imageOr}
    />
    {framingFields.map(({ key, ...field }) => (
      <RangeField
        {...field}
        disabled={!hasImage}
        key={key}
        onChange={(value) => onFramingChange({ ...framing, [key]: value })}
        unit="%"
        value={framing[key]}
      />
    ))}
    <ChoiceGroup
      choices={gapChoices}
      legend={messages.artwork.gap}
      onChange={onGapModeChange}
      value={gapMode}
    />
  </Panel>
);
