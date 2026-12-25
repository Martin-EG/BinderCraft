import { lazy, Suspense } from 'react';

import type { PocketAddress } from '@bindercraft/domain';
import { useMessages } from '@i18n/useMessages';

import { ViewerBoundary } from './ViewerBoundary';

interface LazyBinderViewerProps {
  readonly onFailure: () => void;
  readonly target?: PocketAddress | null;
}

const BinderViewer = lazy(async () => {
  const module = await import('./BinderViewer');
  return { default: module.BinderViewer };
});

export const LazyBinderViewer = ({ onFailure, target = null }: LazyBinderViewerProps) => {
  const messages = useMessages();
  return (
    <ViewerBoundary onFailure={onFailure}>
      <Suspense fallback={<p role="status">{messages.common.loading}</p>}>
        <BinderViewer onFailure={onFailure} target={target} />
      </Suspense>
    </ViewerBoundary>
  );
};
