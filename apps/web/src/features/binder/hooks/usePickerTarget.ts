import type { PocketAddress } from '@bindercraft/domain';
import { getFaceGeometry, isSameAddress, listPocketPositions } from '@bindercraft/domain';
import { findArtworkAt } from '@features/artwork/data/findArtworkAt';
import { useBinderArtwork } from '@features/artwork/hooks/useBinderArtwork';
import { findPageIndex } from '@features/workspace/data/findPageIndex';
import { useWorkspaceStore } from '@features/workspace/data/workspaceStore';
import { useGoToPage } from '@features/workspace/hooks/useGoToPage';
import { usePageNavigation } from '@features/workspace/hooks/usePageNavigation';
import { useWorkspaceBinder } from '@features/workspace/hooks/useWorkspaceBinder';

import { findTargetPocket } from '../data/findTargetPocket';

export const usePickerTarget = () => {
  const { binder, template } = useWorkspaceBinder();
  const { pages } = usePageNavigation();
  const goToPage = useGoToPage();
  const { getArtworks } = useBinderArtwork(binder.id);
  const chosen = useWorkspaceStore((state) => state.pickerAddress);
  const isOpen = useWorkspaceStore((state) => state.isPickerOpen);
  const wantsReplacement = useWorkspaceStore((state) => state.isReplacing);
  const close = useWorkspaceStore((state) => state.closePicker);
  const openAt = useWorkspaceStore((state) => state.openPicker);

  const pockets = pages.flatMap(({ face }) => {
    if (!face) return [];
    const artworks = getArtworks(face.id);
    return listPocketPositions(getFaceGeometry(template.geometry, face.side)).map(
      (position) => {
        const address = { faceId: face.id, position };
        const hasCard = face.placements.some((placement) =>
          isSameAddress(address, { faceId: face.id, position: placement.position }),
        );
        return {
          address,
          hasArtwork: findArtworkAt(artworks, position) !== null,
          hasCard,
        };
      },
    );
  });
  const isReplacing =
    isOpen &&
    wantsReplacement &&
    pockets.some(
      ({ address, hasCard }) =>
        hasCard && chosen !== null && isSameAddress(address, chosen),
    );
  const nextTarget = isReplacing ? chosen : findTargetPocket(pockets, chosen);
  const target = isOpen ? nextTarget : null;

  return {
    close,
    isFull: isOpen && target === null,
    isOpen,
    isReplacing,
    open: () => openAt(null),
    replace: (address: PocketAddress) => {
      goToPage(findPageIndex(binder, address.faceId));
      openAt(address, { isReplacing: true });
    },
    target,
  };
};
