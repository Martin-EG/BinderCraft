import type { Binder, PageFace } from '@bindercraft/domain';
import { NavigationLink } from '@features/binder/components/common/NavigationLink';
import { Page, PageHeading } from '@features/binder/components/common/Page.styles';
import { messages } from '@i18n/messages';

import { useArtworkDesign } from '../hooks/useArtworkDesign';
import { useArtworkImage } from '../hooks/useArtworkImage';
import {
  Controls,
  EditorLayout,
  EditorSubtitle,
  EditorTitle,
  PreviewStage,
} from './ArtworkEditor.styles';
import { ArtworkFace } from './ArtworkFace';
import { ExportPanel } from './ExportPanel';
import { ImageControls } from './ImageControls';

interface ArtworkEditorProps {
  readonly binder: Binder;
  readonly face: PageFace;
  readonly leafNumber: number;
}

export const ArtworkEditor = ({ binder, face, leafNumber }: ArtworkEditorProps) => {
  const { error, image, load } = useArtworkImage();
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
  } = useArtworkDesign(binder, face);

  return (
    <Page>
      <PageHeading>
        <div>
          <EditorTitle>{messages.artwork.title}</EditorTitle>
          <EditorSubtitle>
            {messages.artwork.subtitle(leafNumber, face.side)}
          </EditorSubtitle>
        </div>
        <NavigationLink href={`/binders/${binder.id}`} variant="secondary">
          {messages.artwork.back}
        </NavigationLink>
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
