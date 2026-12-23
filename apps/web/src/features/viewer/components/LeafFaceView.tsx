import type { PageFace, PocketAddress } from '@bindercraft/domain';
import { getFaceGeometry, isSameAddress, listPocketPositions } from '@bindercraft/domain';
import { getPocketRect } from '@bindercraft/geometry';
import { useBinderArtwork } from '@features/artwork/hooks/useBinderArtwork';
import { useWorkspaceBinder } from '@features/workspace/hooks/useWorkspaceBinder';

import { getFilledPositions } from '../data/getFilledPositions';
import { useLeafFace } from '../hooks/useLeafFace';
import { useSceneColors } from '../hooks/useSceneColors';
import { useSettled } from '../hooks/useSettled';
import type { FaceTextures } from '../types/viewer';
import { ArtworkMeshes } from './ArtworkMeshes';
import { BentMesh } from './BentMesh';
import { CardMesh } from './CardMesh';
import { ProtectorMeshes } from './ProtectorMeshes';
import { SleeveMesh } from './SleeveMesh';
import { SlideIn } from './SlideIn';

interface LeafFaceViewProps {
  readonly face: PageFace;
  readonly highlights: readonly PocketAddress[];
  readonly textures: FaceTextures;
}

export const LeafFaceView = ({ face, highlights, textures }: LeafFaceViewProps) => {
  const { binder, template } = useWorkspaceBinder();
  const { depths, faceSize } = useLeafFace();
  const colors = useSceneColors();
  const isSettled = useSettled();
  const geometry = getFaceGeometry(template.geometry, face.side);
  const artworks = useBinderArtwork(binder.id).getArtworks(face.id);
  const pageRect = { x: 0, y: 0, ...faceSize };

  const cardElements = face.placements.map(({ cardId, id, position }) => (
    <SlideIn isSettled={isSettled} key={id} pocket={getPocketRect(geometry, position)}>
      <CardMesh cardId={cardId} pocket={getPocketRect(geometry, position)} />
    </SlideIn>
  ));
  const artworkElements = artworks.map((artwork) => (
    <ArtworkMeshes
      artwork={artwork}
      face={face}
      geometry={geometry}
      key={artwork.design.id}
    />
  ));
  const { protector } = template.leaf;
  const filledPositions = getFilledPositions(
    face,
    geometry,
    artworks.map(({ design }) => design.region),
  );
  const protectors = protector ? (
    <ProtectorMeshes
      isSettled={isSettled}
      pockets={filledPositions.map((position) => ({
        hasCard: face.placements.some((placement) =>
          isSameAddress(
            { faceId: face.id, position },
            { faceId: face.id, position: placement.position },
          ),
        ),
        rect: getPocketRect(geometry, position),
      }))}
      size={protector}
    />
  ) : null;
  const highlightElements = listPocketPositions(geometry)
    .filter((position) =>
      highlights.some((address) => isSameAddress(address, { faceId: face.id, position })),
    )
    .map((position) => (
      <BentMesh
        key={`${position.row}-${position.column}`}
        name="highlight"
        offset={depths.highlight}
        rect={getPocketRect(geometry, position)}
      >
        <meshBasicMaterial
          color={colors.binder.selection}
          depthWrite={false}
          opacity={0.45}
          transparent
        />
      </BentMesh>
    ));

  return (
    <>
      <BentMesh
        name="page"
        offset={depths.page}
        page={{ faceId: face.id, geometry, side: face.side }}
        rect={pageRect}
      >
        <meshStandardMaterial map={textures.page} roughness={0.8} />
      </BentMesh>
      {artworkElements}
      {cardElements}
      {protectors}
      {highlightElements}
      <SleeveMesh rect={pageRect} texture={textures.sleeve} />
    </>
  );
};
