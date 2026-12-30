import { createPinePath } from './createPinePath';

type Point = readonly [x: number, y: number, size: number];

export const HORIZON = 190;
export const SUN = { radius: 44, x: 286, y: 138 } as const;

export const farHills =
  'M0 150C40 118 78 142 118 150S186 128 226 156S300 184 336 160S396 112 428 122V190H0Z';
export const nearHills =
  'M0 168C44 146 92 168 140 176S214 166 256 184S350 176 384 160S418 152 428 154V190H0Z';
export const farShore =
  'M0 226C50 212 104 220 150 236S246 262 300 256S390 226 428 222V286H0Z';
export const nearShore = 'M0 262C60 248 128 262 196 268S330 262 428 270V286H0Z';
export const birds = 'M112 78q5-5 9 0q5-5 9 0M140 66q4-4 7 0q4-4 7 0';

export const stars: readonly Point[] = [
  [18, 22, 0.9],
  [41, 60, 0.6],
  [58, 14, 0.7],
  [84, 40, 1],
  [103, 24, 0.6],
  [127, 48, 0.8],
  [152, 16, 1],
  [178, 38, 0.7],
  [194, 70, 0.6],
  [236, 20, 0.9],
  [252, 52, 0.6],
  [288, 14, 0.7],
  [318, 34, 1],
  [352, 18, 0.7],
  [376, 58, 0.8],
  [404, 26, 0.9],
  [420, 74, 0.6],
];

export const reflections: readonly Point[] = [
  [286, 199, 62],
  [292, 206, 44],
  [280, 213, 52],
  [290, 221, 34],
  [284, 229, 24],
];

const toPines = (pines: readonly Point[]): string =>
  pines.map(([x, base, height]) => createPinePath({ base, height, x })).join('');

export const farPines = toPines([
  [10, 228, 34],
  [28, 224, 46],
  [46, 222, 30],
  [82, 222, 40],
  [96, 224, 54],
  [112, 228, 36],
  [166, 246, 30],
  [368, 240, 30],
  [388, 236, 46],
  [404, 232, 34],
  [420, 230, 52],
]);
export const nearPines = toPines([
  [16, 268, 52],
  [36, 264, 38],
  [62, 262, 60],
  [148, 270, 34],
  [186, 274, 44],
  [350, 272, 32],
  [410, 276, 50],
]);
