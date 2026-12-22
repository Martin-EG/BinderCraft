import type { Card } from '@bindercraft/domain';

export const toCardDetailsRow = ({
  collectorNumber,
  game = '',
  name,
  photo,
  setName,
}: Card) => ({
  name,
  set_name: setName,
  collector_number: collectorNumber,
  game,
  photo_asset_id: photo?.assetId ?? null,
  photo_zoom: photo?.framing.zoom ?? null,
  photo_horizontal: photo?.framing.horizontal ?? null,
  photo_vertical: photo?.framing.vertical ?? null,
});
