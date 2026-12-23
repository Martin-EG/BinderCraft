import type { BinderTemplate } from '../types/template';

const nominalTemplate = {
  version: 1,
  measurementSource: 'Nominal estimate; pending physical measurement',
  verificationStatus: 'unverified',
} as const;

const flexibleTemplate = {
  ...nominalTemplate,
  leaf: { maxBend: 0.5, pitch: 2.4, protector: null },
  maxLeaves: 20,
} as const;

const flexiblePocket = {
  aperture: { width: 66, height: 91 },
  pitch: { x: 70, y: 95 },
  margin: { top: 6, right: 6, bottom: 6, left: 22 },
};

// Rigid protectors keep a filled leaf from bending.
const toploaderTemplate = {
  ...nominalTemplate,
  leaf: {
    maxBend: 0,
    pitch: 5,
    protector: { width: 76, height: 102, thickness: 1.9 },
  },
  maxLeaves: 12,
} as const;

const toploaderPocket = {
  aperture: { width: 79, height: 105 },
  pitch: { x: 83, y: 109 },
  margin: { top: 6, right: 6, bottom: 6, left: 22 },
};

export const binderTemplates: readonly BinderTemplate[] = [
  {
    ...flexibleTemplate,
    key: 'standard-9',
    name: 'Standard 9',
    geometry: { ...flexiblePocket, columns: 3, rows: 3 },
  },
  {
    ...flexibleTemplate,
    key: 'compact-6',
    name: 'Compact 6',
    geometry: { ...flexiblePocket, columns: 3, rows: 2 },
  },
  {
    ...flexibleTemplate,
    key: 'compact-4',
    name: 'Compact 4',
    geometry: { ...flexiblePocket, columns: 2, rows: 2 },
  },
  {
    ...toploaderTemplate,
    key: 'toploader-4',
    name: 'Toploader 4',
    geometry: { ...toploaderPocket, columns: 2, rows: 2 },
  },
  {
    ...toploaderTemplate,
    key: 'toploader-9',
    name: 'Toploader 9',
    geometry: { ...toploaderPocket, columns: 3, rows: 3 },
  },
];
