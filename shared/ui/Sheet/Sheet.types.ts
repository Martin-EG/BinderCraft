import type { ReactNode } from 'react';

export interface SheetExpansion {
  readonly collapseLabel: string;
  readonly expandLabel: string;
}

export interface SheetProps {
  readonly children: ReactNode;
  readonly closeLabel: string;
  readonly expansion?: SheetExpansion;
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly title: string;
}
