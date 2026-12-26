import { describe, expect, it } from 'vitest';

import type { TemplateKey } from '../types/template';
import { binderTemplates } from './binderTemplates';
import { getNewestTemplate } from './getNewestTemplate';

describe('getNewestTemplate', () => {
  it.each(binderTemplates)('finds $key', ({ key, version }) => {
    const template = getNewestTemplate(key);

    expect(template.key).toBe(key);
    expect(template.version).toBeGreaterThanOrEqual(version);
  });

  it('rejects an unknown template', () => {
    expect(() => getNewestTemplate('custom' as TemplateKey)).toThrow(
      'TEMPLATE_NOT_FOUND',
    );
  });
});
