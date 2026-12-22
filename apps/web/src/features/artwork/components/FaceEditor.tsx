import { useState } from 'react';

import type { Binder, PageFace } from '@bindercraft/domain';
import { getFaceGeometry, getTemplate } from '@bindercraft/domain';
import { createId } from '@features/binder/data/createId';

import { useOpenedDesign } from '../hooks/useOpenedDesign';
import { useSavedDesign } from '../hooks/useSavedDesign';
import type { FaceArtwork } from '../types/design';
import { ArtworkEditor } from './ArtworkEditor';
import { ArtworkLoading } from './ArtworkLoading';
import { DesignLoadError } from './DesignLoadError';

interface FaceEditorProps {
  readonly artworks: readonly FaceArtwork[];
  readonly binder: Binder;
  readonly face: PageFace;
  readonly leafNumber: number;
}

export const FaceEditor = ({ artworks, binder, face, leafNumber }: FaceEditorProps) => {
  const [designId, setDesignId] = useState(() => artworks[0]?.design.id ?? createId());
  const [hasSwitched, setHasSwitched] = useState(false);
  const { geometry } = getTemplate(binder.templateKey, binder.templateVersion);
  const files = useSavedDesign({
    binderId: binder.id,
    designId,
    face,
    geometry: getFaceGeometry(geometry, face.side),
  });
  const { isError, isLoading, saved } = useOpenedDesign(files.data);

  const openDesign = (id: string) => {
    setDesignId(id);
    setHasSwitched(true);
  };

  if (files.isError || isError) return <DesignLoadError binderId={binder.id} />;
  if (isLoading) return <ArtworkLoading />;
  return (
    <ArtworkEditor
      artworks={artworks}
      binder={binder}
      designId={designId}
      face={face}
      hasSwitched={hasSwitched}
      key={designId}
      leafNumber={leafNumber}
      onAdd={() => openDesign(createId())}
      onOpen={openDesign}
      saved={saved}
    />
  );
};
