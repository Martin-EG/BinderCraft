import { expect, it } from 'vitest';

import { photoCard } from '../testing/photoCard';
import { toCardDetailsRow } from './toCardDetailsRow';

it('maps editable values and clears a missing photo', () => {
  expect(toCardDetailsRow(photoCard)).toEqual({
    name: 'Snapshot',
    set_name: '',
    collector_number: '7',
    game: 'Pokémon',
    photo_asset_id: 'photo-asset',
    photo_zoom: 150,
    photo_horizontal: 40,
    photo_vertical: 60,
  });
  expect(toCardDetailsRow({ ...photoCard, photo: undefined })).toMatchObject({
    photo_asset_id: null,
    photo_zoom: null,
  });
});
