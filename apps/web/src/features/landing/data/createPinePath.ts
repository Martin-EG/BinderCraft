interface Pine {
  readonly base: number;
  readonly height: number;
  readonly x: number;
}

const TIERS = [
  { bottom: 0, halfWidth: 0.24, top: 0.55 },
  { bottom: 0.28, halfWidth: 0.19, top: 0.8 },
  { bottom: 0.55, halfWidth: 0.13, top: 1 },
];

const round = (value: number): number => Math.round(value * 10) / 10;

export const createPinePath = ({ base, height, x }: Pine): string =>
  TIERS.map(({ bottom, halfWidth, top }) => {
    const left = round(x - halfWidth * height);
    const right = round(x + halfWidth * height);
    const foot = round(base - bottom * height);
    return `M${left} ${foot}L${x} ${round(base - top * height)}L${right} ${foot}Z`;
  }).join('');
