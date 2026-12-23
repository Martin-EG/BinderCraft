import type { PageFace } from '@bindercraft/domain';

import type { useStudio } from '../hooks/useStudio';
import { ArtPromptPanel } from './ArtPromptPanel';
import { GapField } from './GapField';
import { LayerSettingsPanel } from './LayerSettingsPanel';
import { LayersPanel } from './LayersPanel';

interface DesignControlsProps {
  readonly face: PageFace;
  readonly studio: ReturnType<typeof useStudio>;
}

export const DesignControls = ({ face, studio }: DesignControlsProps) => {
  const { addImage, gapMode, imageError, plan, setGapMode, stack } = studio;
  const settings =
    stack.selected && plan ? (
      <LayerSettingsPanel artboard={plan.masterMm} layer={stack.selected} stack={stack} />
    ) : null;

  return (
    <>
      <LayersPanel
        error={imageError}
        onAdd={(file) => void addImage(file)}
        stack={stack}
      />
      {settings}
      <ArtPromptPanel face={face} studio={studio} />
      <GapField onChange={setGapMode} value={gapMode} />
    </>
  );
};
