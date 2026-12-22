import type { Texture } from 'three';

import type { PageFace, PocketAddress } from '@bindercraft/domain';
import { getFaceGeometry, isSameAddress, listPocketPositions } from '@bindercraft/domain';
import { getPocketRect } from '@bindercraft/geometry';
import { getArtworkWindows } from '@features/artwork/data/getArtworkWindows';
import { useBinderArtwork } from '@features/artwork/hooks/useBinderArtwork';
import { useWorkspaceBinder } from '@features/binder/hooks/useWorkspaceBinder';

import { useArtworkTexture } from '../hooks/useArtworkTexture';
import { useLeafFace } from '../hooks/useLeafFace';
import { useSceneColors } from '../hooks/useSceneColors';
import { BentMesh } from './BentMesh';
import { CardMesh } from './CardMesh';

interface LeafFaceViewProps {
  readonly face: PageFace;
  readonly highlights: readonly PocketAddress[];
  readonly pageTexture: Texture;
}

export const LeafFaceView = ({ face, highlights, pageTexture }: LeafFaceViewProps) => {
  const { binder, template } = useWorkspaceBinder();
  const { faceSize } = useLeafFace();
  const colors = useSceneColors();
  const geometry = getFaceGeometry(template.geometry, face.side);
  const artwork = useBinderArtwork(binder.id).getArtwork(face.id);
  const artworkTexture = useArtworkTexture(artwork?.previewUrl ?? null);
  const pageRect = { x: 0, y: 0, ...faceSize };

  const cardElements = face.placements.map(({ cardId, id, position }) => (
    <CardMesh cardId={cardId} key={id} pocket={getPocketRect(geometry, position)} />
  ));
  const windows =
    artwork && artworkTexture ? getArtworkWindows(artwork.design, face, geometry) : [];
  const artworkElements = windows.map(({ crop, position, rect }) => (
    <BentMesh
      crop={crop}
      key={`${position.row}-${position.column}`}
      name="artwork"
      offset={0.3}
      rect={rect}
    >
      <meshStandardMaterial map={artworkTexture} roughness={0.6} />
    </BentMesh>
  ));
  const highlightElements = listPocketPositions(geometry)
    .filter((position) =>
      highlights.some((address) => isSameAddress(address, { faceId: face.id, position })),
    )
    .map((position) => (
      <BentMesh
        key={`${position.row}-${position.column}`}
        name="highlight"
        offset={0.9}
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
        offset={0.1}
        page={{ faceId: face.id, geometry, side: face.side }}
        rect={pageRect}
      >
        <meshStandardMaterial map={pageTexture} roughness={0.8} />
      </BentMesh>
      {artworkElements}
      {cardElements}
      {highlightElements}
      <BentMesh name="sleeve" offset={1} rect={pageRect}>
        <meshStandardMaterial
          color={colors.binder.gloss}
          depthWrite={false}
          opacity={0.04}
          roughness={0.2}
          transparent
        />
      </BentMesh>
    </>
  );
};
