import type { Binder, PageFace } from '@bindercraft/domain';
import { Page, PageHeading } from '@features/binder/components/common/Page.styles';
import { messages } from '@i18n/messages';

import { useArtworkDesign } from '../hooks/useArtworkDesign';
import { useArtworkImage } from '../hooks/useArtworkImage';
import { useDesignSaving } from '../hooks/useDesignSaving';
import type { SavedDesign } from '../types/design';
import {
  Controls,
  EditorLayout,
  EditorSubtitle,
  EditorTitle,
  PreviewStage,
} from './ArtworkEditor.styles';
import { ArtworkFace } from './ArtworkFace';
import { BackToBinder } from './BackToBinder';
import { DesignActions } from './DesignActions';
import { ExportPanel } from './ExportPanel';
import { ImageControls } from './ImageControls';

interface ArtworkEditorProps {
  readonly binder: Binder;
  readonly face: PageFace;
  readonly leafNumber: number;
  readonly saved?: SavedDesign | null;
}

export const ArtworkEditor = ({
  binder,
  face,
  leafNumber,
  saved = null,
}: ArtworkEditorProps) => {
  const { error, image, load } = useArtworkImage(saved?.original);
  const {
    framing,
    framingPercent,
    gapMode,
    geometry,
    plan,
    region,
    setFramingPercent,
    setGapMode,
    togglePocket,
  } = useArtworkDesign(binder, face, saved?.design);
  const binderHref = `/binders/${binder.id}`;
  const saving = useDesignSaving({
    binderId: binder.id,
    faceId: face.id,
    image,
    initial: saved,
    settings: { framing: framingPercent, gapMode, region },
  });

  return (
    <Page>
      <PageHeading>
        <div>
          <EditorTitle>{messages.artwork.title}</EditorTitle>
          <EditorSubtitle>
            {messages.artwork.subtitle(leafNumber, face.side)}
          </EditorSubtitle>
        </div>
        <BackToBinder hasUnsavedChanges={saving.isChanged} href={binderHref} />
      </PageHeading>
      <EditorLayout>
        <PreviewStage>
          <ArtworkFace
            face={face}
            framing={framing}
            geometry={geometry}
            image={image}
            leafNumber={leafNumber}
            onToggle={togglePocket}
            plan={plan}
            region={region}
          />
        </PreviewStage>
        <Controls>
          <ImageControls
            error={error}
            framing={framingPercent}
            gapMode={gapMode}
            hasImage={image !== null}
            onFramingChange={setFramingPercent}
            onGapModeChange={setGapMode}
            onSelectFile={load}
          />
          <DesignActions binderHref={binderHref} saving={saving} />
          <ExportPanel
            binder={binder}
            framing={framing}
            gapMode={gapMode}
            image={image}
            leafNumber={leafNumber}
            plan={plan}
            side={face.side}
          />
        </Controls>
      </EditorLayout>
    </Page>
  );
};
