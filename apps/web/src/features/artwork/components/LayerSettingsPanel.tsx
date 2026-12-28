import type { ReactNode } from 'react';

import type { SizeMm } from '@bindercraft/geometry';
import { Button } from '@bindercraft/shared/ui';
import { useMessages } from '@i18n/useMessages';

import { getLayerName } from '../data/getLayerName';
import type { useLayers } from '../hooks/useLayers';
import type { EditedLayer } from '../types/layer';
import { LayerFields } from './LayerFields';
import { LayerActions, LayerHeading } from './LayerSettingsPanel.styles';
import { LayerStyleFields } from './LayerStyleFields';
import { MaskFields } from './MaskFields';
import { Panel, PanelNote } from './Panel.styles';

interface LayerSettingsPanelProps {
  readonly artboard: SizeMm;
  readonly children?: ReactNode;
  readonly layer: EditedLayer;
  readonly stack: Pick<
    ReturnType<typeof useLayers>,
    'canMoveDown' | 'canMoveUp' | 'change' | 'duplicate' | 'isFull' | 'move' | 'remove'
  >;
}

const FILL_SETTINGS = { rotation: 0, scale: 100, x: 50, y: 50 };

export const LayerSettingsPanel = ({
  artboard,
  children,
  layer,
  stack,
}: LayerSettingsPanelProps) => {
  const messages = useMessages();
  const { id, isLocked } = layer;
  const title = messages.layers.settings(getLayerName(messages, layer));
  const fillAction = {
    isDisabled: isLocked,
    label: messages.layers.fill,
    run: () => stack.change(id, FILL_SETTINGS),
  };
  const actions = [
    ...(layer.kind === 'image' ? [fillAction] : []),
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
  const maskFields =
    layer.kind === 'image' ? (
      <MaskFields
        artboard={artboard}
        layer={layer}
        onChange={(changes) => stack.change(id, changes)}
      />
    ) : null;
  const lockedNote = isLocked ? <PanelNote>{messages.layers.locked}</PanelNote> : null;

  return (
    <Panel aria-label={title}>
      <LayerHeading>{title}</LayerHeading>
      {lockedNote}
      <LayerStyleFields layer={layer} onChange={(changes) => stack.change(id, changes)} />
      {maskFields}
      {children}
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
