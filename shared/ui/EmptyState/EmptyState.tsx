import { EmptyContainer, EmptyDescription, EmptyTitle } from './EmptyState.styles';
import type { EmptyStateProps } from './EmptyState.types';

export const EmptyState = ({ action, description, title }: EmptyStateProps) => (
  <EmptyContainer>
    <EmptyTitle>{title}</EmptyTitle>
    <EmptyDescription>{description}</EmptyDescription>
    {action}
  </EmptyContainer>
);
