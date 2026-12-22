const POINTS_PER_MM = 72 / 25.4;

export const mmToPoints = (mm: number): number => mm * POINTS_PER_MM;
