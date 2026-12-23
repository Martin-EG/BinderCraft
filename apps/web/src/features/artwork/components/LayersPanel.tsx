import { Button } from '@bindercraft/shared/ui';
import { ImageField } from '@features/images/components/ImageField';
import type { ImageErrorCode } from '@features/images/types/image';
import { useMessages } from '@i18n/useMessages';

import type { useLayers } from '../hooks/useLayers';
import { LayerItem } from './LayerItem';
import { LayerActions } from './LayerSettingsPanel.styles';
import { LayerList } from './LayersPanel.styles';
import { Panel, PanelNote, PanelTitle } from './Panel.styles';

interface LayersPanelProps {
  readonly error: ImageErrorCode | null;
  readonly onAdd: (file: File) => void;
  readonly stack: Pick<
    ReturnType<typeof useLayers>,
    'addFill' | 'addText' | 'change' | 'isFull' | 'layers' | 'select' | 'selected'
  >;
}

export const LayersPanel = ({
  error,
  onAdd,
  stack: { addFill, addText, change, isFull, layers, select, selected },
}: LayersPanelProps) => {
  const messages = useMessages();
  const list =
    layers.length > 0 ? (
      <>
        <PanelNote>{messages.layers.order}</PanelNote>
        <LayerList>
          {layers.toReversed().map((layer) => (
            <LayerItem
              isSelected={layer === selected}
              key={layer.id}
              layer={layer}
              onChange={(changes) => change(layer.id, changes)}
              onSelect={() => select(layer.id)}
            />
          ))}
        </LayerList>
      </>
    ) : null;
  const addControls = isFull ? (
    <PanelNote>{messages.layers.limit}</PanelNote>
  ) : (
    <>
      <LayerActions>
        <Button onClick={addText} size="compact" variant="secondary">
          {messages.layers.addText}
        </Button>
        <Button onClick={addFill} size="compact" variant="secondary">
          {messages.layers.addFill}
        </Button>
      </LayerActions>
      <ImageField
        error={error}
        isRepeatable
        label={messages.artwork.image}
        onSelect={onAdd}
      />
    </>
  );

  return (
    <Panel aria-label={messages.layers.title}>
      <PanelTitle>{messages.layers.title}</PanelTitle>
      {list}
      {addControls}
    </Panel>
  );
};
