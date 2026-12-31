import { beforeAll, beforeEach, describe, expect, it } from 'vitest';

import { binderTemplates, createBinder } from '@bindercraft/domain';

import { maskShapes } from '../../apps/web/src/features/artwork/data/maskOptions';
import { textFonts } from '../../apps/web/src/features/artwork/data/textFonts';
import type { TestDatabase } from '../testing/createTestDatabase';
import { createTestDatabase } from '../testing/createTestDatabase';

const createId = () => crypto.randomUUID();
const [template] = binderTemplates;
if (!template) throw new Error('Expected a template');

let database: TestDatabase;
let faceId: string;
let imageId: string;
let owner: string;
let previewId: string;

const run = async <Row>(sql: string, values: unknown[] = [], userId = owner) =>
  database.runAs(
    userId,
    async (transaction) => (await transaction.query<Row>(sql, values)).rows,
  );
const upload = (assetId: string, file: string, userId = owner) =>
  database.admin.query(
    `insert into storage.objects (bucket_id, name) values ('artwork', $1)`,
    [`${userId}/${assetId}/${file}`],
  );

const buildLayer = (changes: object = {}) => ({
  id: createId(),
  kind: 'image',
  assetId: imageId,
  name: 'art.png',
  width: 1500,
  height: 1050,
  x: 50.25,
  y: 50,
  scale: 100,
  rotation: -45,
  opacity: 80,
  isVisible: true,
  isLocked: false,
  ...changes,
});
const mask = { mask: 'star', maskX: 0, maskY: 100, maskZoom: 400 };
const buildText = (changes: object = {}) =>
  buildLayer({
    kind: 'text',
    assetId: undefined,
    width: undefined,
    height: undefined,
    align: 'left',
    color: '#ff00aa',
    content: 'Hello\nthere',
    font: 'figtree',
    isBold: true,
    ...changes,
  });
const buildFill = (changes: object = {}) =>
  buildText({
    kind: 'fill',
    align: undefined,
    content: undefined,
    font: undefined,
    isBold: undefined,
    ...changes,
  });
const buildDesign = (layers: unknown) => ({
  id: createId(),
  faceId,
  assetId: previewId,
  width: 750,
  height: 1050,
  region: [{ row: 0, column: 0 }],
  gapMode: 'compensated',
  zoom: 100,
  horizontal: 50,
  vertical: 50,
  revision: 0,
  layers,
});
const save = async (design: object) => {
  const [row] = await run<{ revision: number }>(
    'select public.save_face_design($1::jsonb) as revision',
    [JSON.stringify(design)],
  );
  return row?.revision;
};

beforeAll(async () => {
  database = await createTestDatabase();
});
beforeEach(async () => {
  owner = await database.addUser();
  const binder = createBinder(
    { coverColor: 'cobalt', leafCount: 1, name: 'Art', template },
    createId,
  );
  await run('select public.save_binder($1::jsonb)', [JSON.stringify(binder)]);
  faceId = binder.leaves[0]?.front.id ?? '';
  imageId = createId();
  previewId = createId();
  await upload(imageId, 'original');
  await upload(imageId, 'preview');
  await upload(previewId, 'preview');
});

describe('design layers', () => {
  it('stores layers in order and safely repeats a save', async () => {
    const layers = [buildLayer(), buildLayer({ name: 'top.png' })];
    const design = buildDesign(layers);

    expect([await save(design), await save(design)]).toEqual([1, 1]);
    expect(await run('select layers from public.face_designs')).toEqual([{ layers }]);
  });

  it('stores text and colors without an original image', async () => {
    const layers = [buildFill(), buildText(), buildText({ content: '' })];

    expect(await save(buildDesign(layers))).toBe(1);
    expect(await run('select layers from public.face_designs')).toEqual([
      { layers: JSON.parse(JSON.stringify(layers)) },
    ]);
  });

  it('turns a single image design into layers', async () => {
    const single = { ...buildDesign(null), assetId: imageId };
    await save(single);
    expect(await run('select layers from public.face_designs')).toEqual([
      { layers: null },
    ]);

    const layers = [buildLayer()];
    expect(await save({ ...buildDesign(layers), id: single.id, revision: 1 })).toBe(2);
    expect(await run('select layers, asset_id from public.face_designs')).toEqual([
      { layers, asset_id: previewId },
    ]);
  });

  it.each(maskShapes)('accepts the shape %s', async (shape) => {
    const layers = [buildLayer({ ...mask, mask: shape })];

    await expect(save(buildDesign(layers))).resolves.toBeDefined();
  });

  it.each([
    ['no pocket list', null],
    ['one pocket', [{ row: 0, column: 0 }]],
  ])('accepts layers of every kind with %s', async (_, pockets) => {
    const layers = [buildLayer, buildText, buildFill].map((build) => build({ pockets }));

    await expect(save(buildDesign(layers))).resolves.toBeDefined();
  });

  it.each(textFonts)('accepts the font %s', async (font) => {
    await expect(save(buildDesign([buildText({ font })]))).resolves.toBeDefined();
  });

  it.each([
    ['no layers', () => []],
    ['a value that is not a list', () => ({})],
    ['too many layers', () => Array.from({ length: 9 }, () => buildLayer())],
    ['a repeated identity', () => Array(2).fill(buildLayer())],
    ['an unknown kind', () => [buildLayer({ kind: 'video' })]],
    ['a missing setting', () => [buildLayer({ opacity: undefined })]],
    ['a scale out of range', () => [buildLayer({ scale: 401 })]],
    ['a rotation out of range', () => [buildLayer({ rotation: 181 })]],
    ['an opacity out of range', () => [buildLayer({ opacity: -1 })]],
    ['a position out of range', () => [buildLayer({ x: 10_001 })]],
    ['an image that is too large', () => [buildLayer({ width: 60_000, height: 1001 })]],
    ['an image without a file', () => [buildLayer({ assetId: undefined })]],
    ['an unknown shape', () => [buildLayer({ ...mask, mask: 'cloud' })]],
    ['an incomplete mask', () => [buildLayer({ mask: 'star' })]],
    ['a mask zoom out of range', () => [buildLayer({ ...mask, maskZoom: 99 })]],
    ['a mask position out of range', () => [buildLayer({ ...mask, maskX: 101 })]],
    ['a mask on text', () => [buildText(mask)]],
    ['text without content', () => [buildText({ content: undefined })]],
    ['long text', () => [buildText({ content: 'a'.repeat(201) })]],
    ['an unknown font', () => [buildText({ font: 'other' })]],
    ['an unknown alignment', () => [buildText({ align: 'justify' })]],
    ['text without a color', () => [buildText({ color: undefined })]],
    ['an unsafe color', () => [buildFill({ color: 'url(x)' })]],
    ['a color with a line break', () => [buildFill({ color: '#ff00aa\n' })]],
    ['an empty pocket list', () => [buildLayer({ pockets: [] })]],
    ['pockets that are not a list', () => [buildFill({ pockets: 'all' })]],
    [
      'a pocket outside the page',
      () => [buildText({ pockets: [{ row: 9, column: 0 }] })],
    ],
    ['a pocket without a column', () => [buildLayer({ pockets: [{ row: 0 }] })]],
    ['a pocket that is a number', () => [buildLayer({ pockets: [1] })]],
    ['a long name', () => [buildLayer({ name: 'a'.repeat(121) })]],
  ])('rejects %s', async (_, buildLayers) => {
    await expect(save(buildDesign(buildLayers()))).rejects.toThrow('Invalid layers');
  });

  it('accepts the largest design that the studio can make', async () => {
    const pockets = template.geometry;
    const region = Array.from({ length: pockets.rows * pockets.columns }, (_, index) => ({
      row: Math.floor(index / pockets.columns),
      column: index % pockets.columns,
    }));
    const texts = { content: '\u{1F0CF}'.repeat(200), name: '\u{1F0CF}'.repeat(120) };
    const layers = Array.from({ length: 8 }, () =>
      buildText({ ...texts, pockets: region, x: -1234.123456789012 }),
    );

    await expect(save({ ...buildDesign(layers), region })).resolves.toBe(1);
  });

  it.each([
    [
      'layers',
      { layers: [buildFill({ extra: 'a'.repeat(32_768) })] },
      'face_designs_layers_size',
    ],
    [
      'pockets',
      { region: [{ row: 0, column: 0, extra: 'a'.repeat(2048) }] },
      'face_designs_region_size',
    ],
  ])('rejects unknown content that fills the %s', async (_, changes, constraint) => {
    const design = buildDesign([buildFill()]);

    await expect(save({ ...design, ...changes })).rejects.toMatchObject({
      code: '23514',
      constraint,
    });
    expect(await run('select id from public.face_designs')).toEqual([]);
  });

  it('requires every image and the preview in the same account', async () => {
    const stranger = await database.addUser();
    const otherId = createId();
    await upload(otherId, 'original', stranger);
    const layers = [buildLayer(), buildLayer({ assetId: otherId })];

    await expect(save(buildDesign(layers))).rejects.toThrow('not uploaded');
    await expect(
      save({ ...buildDesign([buildLayer()]), assetId: createId() }),
    ).rejects.toThrow('not uploaded');
  });

  it('does not accept a preview as a single image design', async () => {
    await expect(save(buildDesign(null))).rejects.toThrow('not uploaded');
  });
});
