import { messages } from '@i18n/messages';

import type { useLayers } from '../hooks/useLayers';
import type { ImageErrorCode } from '../types/artwork';
import { ImageField } from './ImageField';
import { LayerItem } from './LayerItem';
import { LayerList } from './LayersPanel.styles';
import { Panel, PanelNote, PanelTitle } from './Panel.styles';

interface LayersPanelProps {
  readonly error: ImageErrorCode | null;
  readonly onAdd: (file: File) => void;
  readonly stack: Pick<
    ReturnType<typeof useLayers>,
    'change' | 'isFull' | 'layers' | 'select' | 'selected'
  >;
}

export const LayersPanel = ({
  error,
  onAdd,
  stack: { change, isFull, layers, select, selected },
}: LayersPanelProps) => {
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
  const imageField = isFull ? (
    <PanelNote>{messages.layers.limit}</PanelNote>
  ) : (
    <ImageField
      error={error}
      isRepeatable
      label={messages.artwork.image}
      onSelect={onAdd}
    />
  );

  return (
    <Panel aria-label={messages.layers.title}>
      <PanelTitle>{messages.layers.title}</PanelTitle>
      {list}
      {imageField}
    </Panel>
  );
};
