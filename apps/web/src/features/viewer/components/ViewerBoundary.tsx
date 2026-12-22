import type { ReactNode } from 'react';
import { Component } from 'react';

interface ViewerBoundaryProps {
  readonly children: ReactNode;
  readonly onFailure: () => void;
}

interface ViewerBoundaryState {
  readonly hasFailed: boolean;
}

export class ViewerBoundary extends Component<ViewerBoundaryProps, ViewerBoundaryState> {
  override state: ViewerBoundaryState = { hasFailed: false };

  static getDerivedStateFromError(): ViewerBoundaryState {
    return { hasFailed: true };
  }

  override componentDidCatch(): void {
    this.props.onFailure();
  }

  override render(): ReactNode {
    return this.state.hasFailed ? null : this.props.children;
  }
}
