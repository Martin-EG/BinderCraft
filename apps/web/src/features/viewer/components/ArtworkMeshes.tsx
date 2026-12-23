import type { PageFace } from '@bindercraft/domain';
import type { PocketGridGeometry } from '@bindercraft/geometry';
import { getArtworkWindows } from '@features/artwork/data/getArtworkWindows';
import type { FaceArtwork } from '@features/artwork/types/design';

import { useArtworkTexture } from '../hooks/useArtworkTexture';
import { useLeafFace } from '../hooks/useLeafFace';
import { BentMesh } from './BentMesh';

interface ArtworkMeshesProps {
  readonly artwork: FaceArtwork;
  readonly face: PageFace;
  readonly geometry: PocketGridGeometry;
}

export const ArtworkMeshes = ({ artwork, face, geometry }: ArtworkMeshesProps) => {
  const { depths } = useLeafFace();
  const texture = useArtworkTexture(artwork.previewUrl);
  if (!texture) return null;

  return getArtworkWindows(artwork.design, face, geometry).map(
    ({ crop, position, rect }) => (
      <BentMesh
        crop={crop}
        key={`${position.row}-${position.column}`}
        name="artwork"
        offset={depths.card}
        rect={rect}
      >
        <meshStandardMaterial map={texture} roughness={0.6} />
      </BentMesh>
    ),
  );
};
