import { usePageNavigation } from '@features/workspace/hooks/usePageNavigation';
import { useWorkspaceBinder } from '@features/workspace/hooks/useWorkspaceBinder';

import { LeafToolbar } from './LeafToolbar';
import { LeafToolbars } from './SpreadView.styles';

export const PageToolbars = () => {
  const { binder, isReadOnly } = useWorkspaceBinder();
  const { pages } = usePageNavigation();
  if (isReadOnly) return null;

  const toolbarElements = pages.map(({ face, leafIndex }) =>
    face ? (
      <LeafToolbar
        artworkHref={`/binders/${binder.id}/art/${face.id}`}
        key={face.side}
        leafIndex={leafIndex}
        side={face.side}
      />
    ) : (
      <div key="cover" />
    ),
  );
  return <LeafToolbars>{toolbarElements}</LeafToolbars>;
};
