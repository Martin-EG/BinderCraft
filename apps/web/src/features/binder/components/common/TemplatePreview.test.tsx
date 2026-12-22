import { describe, expect, it } from 'vitest';

import { getTemplate } from '@bindercraft/domain';
import { renderWithDesign } from '@bindercraft/shared/testing';

import { TemplatePreview } from './TemplatePreview';

describe('TemplatePreview', () => {
  it('draws one decorative pocket per template position', () => {
    const { container } = renderWithDesign(
      <TemplatePreview geometry={getTemplate('compact-6', 1).geometry} />,
    );
    const preview = container.firstElementChild;

    expect(preview).toHaveAttribute('aria-hidden', 'true');
    expect(preview?.children).toHaveLength(6);
  });
});
