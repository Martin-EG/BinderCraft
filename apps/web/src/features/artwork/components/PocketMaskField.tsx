import { getPocketNumber } from '@bindercraft/domain';
import type { CropPlan, PocketGridGeometry } from '@bindercraft/geometry';
import { CheckGroup } from '@bindercraft/shared/ui';
import { useMessages } from '@i18n/useMessages';

import { isShownInPocket } from '../data/isShownInPocket';
import { toggleShownPocket } from '../data/toggleShownPocket';
import type { EditedLayer } from '../types/layer';
import type { PocketMask } from '../types/mask';

interface PocketMaskFieldProps {
  readonly geometry: PocketGridGeometry;
  readonly layer: EditedLayer;
  readonly onChange: (changes: PocketMask) => void;
  readonly plan: CropPlan;
}

export const PocketMaskField = ({
  geometry,
  layer,
  onChange,
  plan,
}: PocketMaskFieldProps) => {
  const messages = useMessages();
  const pockets = plan.windows
    .map(({ position }) => ({ number: getPocketNumber(geometry, position), position }))
    .toSorted((first, second) => first.number - second.number);
  if (pockets.length < 2) return null;

  const available = pockets.map(({ position }) => position);
  const toggle = (value: string) => {
    const pocket = pockets.find(({ number }) => String(number) === value);
    if (pocket) onChange(toggleShownPocket(layer, pocket.position, available));
  };

  return (
    <CheckGroup
      disabled={layer.isLocked}
      isRequired
      legend={messages.layers.pockets}
      onToggle={toggle}
      options={pockets.map(({ number }) => ({
        label: messages.layers.pocket(number),
        value: String(number),
      }))}
      values={pockets
        .filter(({ position }) => isShownInPocket(layer, position))
        .map(({ number }) => String(number))}
    />
  );
};
