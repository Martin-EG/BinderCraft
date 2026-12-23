import { describe, expect, it } from 'vitest';

import { messagesByLocale } from './messages';

type Entry = readonly [path: string, value: unknown];

const flatten = (value: unknown, path = ''): readonly Entry[] =>
  typeof value === 'object' && value !== null
    ? Object.entries(value).flatMap(([key, child]) => flatten(child, `${path}.${key}`))
    : [[path, value]];

const english = flatten(messagesByLocale.en);
const spanish = flatten(messagesByLocale.es);
const sampleArguments = [
  [1, 1, 1],
  [2, 2, 2],
  ['A', 'B', true],
  [0, 'front', 0],
] as const;

const fill = (value: unknown) =>
  typeof value === 'function'
    ? sampleArguments.map((sample) => {
        try {
          return String(value(...sample));
        } catch {
          return null;
        }
      })
    : [String(value)];

describe('messages', () => {
  it('has the same texts in both languages', () => {
    expect(spanish.map(([path]) => path)).toEqual(english.map(([path]) => path));
  });

  it('uses every detail in both languages', () => {
    const countInputs = ([path, value]: Entry) => [
      path,
      typeof value === 'function' ? value.length : 0,
    ];
    expect(spanish.map(countInputs)).toEqual(english.map(countInputs));
  });

  it('never leaves a text empty or broken', () => {
    const texts = [...english, ...spanish].flatMap(([path, value]) =>
      fill(value).map((text) => [path, text] as const),
    );
    const broken = texts.filter(
      ([, text]) => text?.trim() === '' || /NaN|\[object/.test(text ?? ''),
    );
    expect(broken).toEqual([]);
  });

  it('uses natural singular and plural forms in Spanish', () => {
    const { artPrompt, library, share, workspace } = messagesByLocale.es;
    expect(library.summary('Compacta 4', 1, 2)).toBe('Compacta 4 · 1 hoja · 2 cartas');
    expect(share.visiblePhotos(1)).toBe('1 foto que agregaste');
    expect(artPrompt.pockets(2)).toBe('El arte cubrirá 2 bolsillos.');
    expect(workspace.goToSpread(1, 0, true)).toBe('Ir al pliego 1: sin cartas, con arte');
    expect(workspace.face(2, 'back')).toBe('Hoja 2 · reverso');
  });

  it('keeps the name of a copy within the limit', () => {
    const name = 'x'.repeat(60);
    expect(messagesByLocale.en.library.copyName(name)).toHaveLength(60);
    expect(messagesByLocale.es.library.copyName(name)).toHaveLength(60);
  });
});
