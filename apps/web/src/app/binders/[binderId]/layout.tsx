import type { ReactNode } from 'react';

import { CardCollectionProvider } from '@features/cards/components/CardCollectionProvider';

interface BinderLayoutProps {
  readonly children: ReactNode;
}

export default function BinderLayout({ children }: BinderLayoutProps) {
  return <CardCollectionProvider>{children}</CardCollectionProvider>;
}
