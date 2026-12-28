import type { PageFace } from '@bindercraft/domain';

import type { useStudio } from '../hooks/useStudio';
import { ArtPromptPanel } from './ArtPromptPanel';
import { GapField } from './GapField';
import { LayerSettingsPanel } from './LayerSettingsPanel';
import { LayersPanel } from './LayersPanel';
import { PocketMaskField } from './PocketMaskField';

interface DesignControlsProps {
  readonly face: PageFace;
  readonly studio: ReturnType<typeof useStudio>;
}

export const DesignControls = ({ face, studio }: DesignControlsProps) => {
  const { addImage, gapMode, geometry, imageError, plan, setGapMode, stack } = studio;
  const { selected } = stack;
  const settings =
    selected && plan ? (
      <LayerSettingsPanel artboard={plan.masterMm} layer={selected} stack={stack}>
        <PocketMaskField
          geometry={geometry}
          layer={selected}
          onChange={(changes) => stack.change(selected.id, changes)}
          plan={plan}
        />
      </LayerSettingsPanel>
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
