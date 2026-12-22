import type { SizeMm } from '@bindercraft/geometry';
import { Button } from '@bindercraft/shared/ui';
import { messages } from '@i18n/messages';

import type { useLayers } from '../hooks/useLayers';
import type { EditedLayer } from '../types/layer';
import { LayerFields } from './LayerFields';
import { LayerActions, LayerHeading } from './LayerSettingsPanel.styles';
import { Panel, PanelNote } from './Panel.styles';

interface LayerSettingsPanelProps {
  readonly artboard: SizeMm;
  readonly layer: EditedLayer;
  readonly stack: Pick<
    ReturnType<typeof useLayers>,
    'canMoveDown' | 'canMoveUp' | 'change' | 'duplicate' | 'isFull' | 'move' | 'remove'
  >;
}

const FILL_SETTINGS = { rotation: 0, scale: 100, x: 50, y: 50 };

export const LayerSettingsPanel = ({
  artboard,
  layer,
  stack,
}: LayerSettingsPanelProps) => {
  const { id, isLocked } = layer;
  const title = messages.layers.settings(messages.layers.name(layer.name));
  const actions = [
    {
      isDisabled: isLocked,
      label: messages.layers.fill,
      run: () => stack.change(id, FILL_SETTINGS),
    },
    {
      isDisabled: !stack.canMoveUp,
      label: messages.layers.moveUp,
      run: () => stack.move(1),
    },
    {
      isDisabled: !stack.canMoveDown,
      label: messages.layers.moveDown,
      run: () => stack.move(-1),
    },
    {
      isDisabled: stack.isFull,
      label: messages.layers.duplicate,
      run: stack.duplicate,
    },
    { isDisabled: isLocked, label: messages.layers.delete, run: stack.remove },
  ];
  const lockedNote = isLocked ? <PanelNote>{messages.layers.locked}</PanelNote> : null;

  return (
    <Panel aria-label={title}>
      <LayerHeading>{title}</LayerHeading>
      {lockedNote}
      <LayerFields
        artboard={artboard}
        layer={layer}
        onChange={(changes) => stack.change(id, changes)}
      />
      <LayerActions>
        {actions.map(({ isDisabled, label, run }) => (
          <Button
            disabled={isDisabled}
            key={label}
            onClick={run}
            size="compact"
            variant="secondary"
          >
            {label}
          </Button>
        ))}
      </LayerActions>
    </Panel>
  );
};
