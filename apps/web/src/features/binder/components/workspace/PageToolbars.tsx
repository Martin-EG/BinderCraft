import { usePageNavigation } from '@features/workspace/hooks/usePageNavigation';
import { useWorkspaceBinder } from '@features/workspace/hooks/useWorkspaceBinder';

import { LeafToolbar } from './LeafToolbar';
import { LeafToolbars } from './SpreadView.styles';

interface PageToolbarsProps {
  readonly onDuplicate?: () => void;
}

export const PageToolbars = ({ onDuplicate }: PageToolbarsProps) => {
  const { binder, isReadOnly } = useWorkspaceBinder();
  const { pages } = usePageNavigation();
  if (isReadOnly) return null;

  const toolbarElements = pages.map(({ face, leafIndex }) =>
    face ? (
      <LeafToolbar
        artworkHref={`/binders/${binder.id}/art/${face.id}`}
        key={face.side}
        leafIndex={leafIndex}
        onDuplicate={onDuplicate}
        side={face.side}
      />
    ) : (
      <div key="cover" />
    ),
  );
  return <LeafToolbars>{toolbarElements}</LeafToolbars>;
};
