import { lazy, Suspense } from 'react';

import { messages } from '@i18n/messages';

import { ViewerBoundary } from './ViewerBoundary';

interface LazyBinderViewerProps {
  readonly onFailure: () => void;
}

const BinderViewer = lazy(async () => {
  const module = await import('./BinderViewer');
  return { default: module.BinderViewer };
});

export const LazyBinderViewer = ({ onFailure }: LazyBinderViewerProps) => (
  <ViewerBoundary onFailure={onFailure}>
    <Suspense fallback={<p role="status">{messages.common.loading}</p>}>
      <BinderViewer onFailure={onFailure} />
    </Suspense>
  </ViewerBoundary>
);
