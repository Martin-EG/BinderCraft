import type { BinderTemplate } from '../types/template';

const nominalPocket = {
  aperture: { width: 66, height: 91 },
  pitch: { x: 70, y: 95 },
  margin: { top: 6, right: 6, bottom: 6, left: 22 },
};

const nominalTemplate = {
  version: 1,
  maxLeaves: 20,
  measurementSource: 'Nominal estimate; pending physical measurement',
  verificationStatus: 'unverified',
} as const;

export const binderTemplates: readonly BinderTemplate[] = [
  {
    ...nominalTemplate,
    key: 'standard-9',
    name: 'Standard 9',
    geometry: { ...nominalPocket, columns: 3, rows: 3 },
  },
  {
    ...nominalTemplate,
    key: 'compact-6',
    name: 'Compact 6',
    geometry: { ...nominalPocket, columns: 3, rows: 2 },
  },
  {
    ...nominalTemplate,
    key: 'compact-4',
    name: 'Compact 4',
    geometry: { ...nominalPocket, columns: 2, rows: 2 },
  },
];
