import { listPocketPositions } from '@bindercraft/domain';
import type { PocketGridGeometry } from '@bindercraft/geometry';

import { PreviewPage, PreviewPocket } from './TemplatePreview.styles';

interface TemplatePreviewProps {
  readonly geometry: PocketGridGeometry;
}

export const TemplatePreview = ({ geometry }: TemplatePreviewProps) => (
  <PreviewPage $columns={geometry.columns} aria-hidden>
    {listPocketPositions(geometry).map(({ column, row }) => (
      <PreviewPocket key={`${row}-${column}`} />
    ))}
  </PreviewPage>
);
