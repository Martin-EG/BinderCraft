import { describe, expect, it } from 'vitest';

import { en } from '@i18n/en';

import { createPhase, createReport } from '../testing/createReport';
import { describeResults } from './describeResults';

describe('describeResults', () => {
  it('compares each view with the target', () => {
    const lines = describeResults(en, createReport());

    expect(lines[0]).toMatch(/gives 60 FPS/);
    expect(lines[1]).toBe('Flat view: 60 FPS, p95 20 ms. Reaches 30 FPS.');
    expect(lines[2]).toContain('Below 30 FPS.');
    expect(lines.at(-1)).toBe('3D memory stayed stable.');
  });

  it('warns when the device does not animate turns', () => {
    const { device } = createReport();
    const report = createReport({ device: { ...device, isMotionReduced: true } });

    expect(describeResults(en, report).at(-1)).toMatch(/Reduced motion/);
  });

  it('reports growth, a lost view and an interruption', () => {
    const grown = describeResults(
      en,
      createReport({ spatial: createPhase(40, [40, 80]) }),
    );
    const lost = describeResults(
      en,
      createReport({ isInterrupted: true, reduced: null, spatial: null }),
    );

    expect(grown.at(-1)).toBe('3D memory grew between passes.');
    expect(lost).toContain('3D view: the view was lost.');
    expect(lost).toContain('3D memory needs two full passes to be judged.');
    expect(lost.at(-1)).toMatch(/screen was left/);
  });
});
