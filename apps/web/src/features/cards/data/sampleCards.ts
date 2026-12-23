import type { Card } from '@bindercraft/domain';

const SAMPLE_SET = 'Sample set';

const sampleNames = [
  'Mossfang',
  'Tidewhisk',
  'Emberling',
  'Glintowl',
  'Duskhare',
  'Pebblor',
  'Voltnewt',
  'Frostlark',
];

// Older binders can still contain these cards, which are no longer offered.
export const sampleCards: readonly Card[] = sampleNames.map((name, index) => ({
  id: `sample-${index + 1}`,
  name,
  setName: SAMPLE_SET,
  collectorNumber: `${index + 1}/${sampleNames.length}`,
}));
