import { describe, expect, it } from 'vitest';

import { getTemplate } from './getTemplate';
import { listNewestTemplates } from './listNewestTemplates';

const standard = getTemplate('standard-9', 1);
const compact = getTemplate('compact-4', 1);
const measuredStandard = { ...standard, version: 2 };

describe('listNewestTemplates', () => {
  it('lists each layout once, in its newest version', () => {
    expect(listNewestTemplates([standard, compact, measuredStandard])).toEqual([
      compact,
      measuredStandard,
    ]);
  });

  it('keeps layouts that have a single version', () => {
    expect(listNewestTemplates([standard, compact])).toEqual([standard, compact]);
  });
});
