import { useLayoutEffect, useRef, useState } from 'react';

const PAGE_SIZE = 60;

export const useListPages = <Entry>(entries: readonly Entry[]) => {
  const listRef = useRef<HTMLUListElement>(null);
  const [limit, setLimit] = useState(PAGE_SIZE);

  // The button that shows more can be gone, so the focus goes to the first new row.
  useLayoutEffect(() => {
    if (limit === PAGE_SIZE) return;
    const firstNewRow = listRef.current?.children[limit - PAGE_SIZE];
    firstNewRow?.querySelector('button')?.focus();
  }, [limit]);

  return {
    hasMore: entries.length > limit,
    listRef,
    showFirstPage: () => setLimit(PAGE_SIZE),
    showMore: () => setLimit(limit + PAGE_SIZE),
    visibleEntries: entries.slice(0, limit),
  };
};
