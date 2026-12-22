import type { Binder, PageFace } from '@bindercraft/domain';
import { Page } from '@features/binder/components/common/Page.styles';

import { getDefaultSelection } from '../data/getDefaultSelection';
import { useArtworkDesign } from '../hooks/useArtworkDesign';
import { useArtworkImage } from '../hooks/useArtworkImage';
import { useDesignSaving } from '../hooks/useDesignSaving';
import { useLeaveGuard } from '../hooks/useLeaveGuard';
import type { FaceArtwork, SavedDesign } from '../types/design';
import { Controls, EditorLayout, PreviewStage } from './ArtworkEditor.styles';
import { ArtworkFace } from './ArtworkFace';
import { DesignActions } from './DesignActions';
import { DesignSwitcher } from './DesignSwitcher';
import { EditorHeading } from './EditorHeading';
import { ExportPanel } from './ExportPanel';
import { ImageControls } from './ImageControls';
import { LeaveDialog } from './LeaveDialog';

interface ArtworkEditorProps {
  readonly artworks: readonly FaceArtwork[];
  readonly binder: Binder;
  readonly designId: string;
  readonly face: PageFace;
  readonly hasSwitched: boolean;
  readonly leafNumber: number;
  readonly onAdd: () => void;
  readonly onOpen: (designId: string) => void;
  readonly saved: SavedDesign | null;
}

export const ArtworkEditor = ({
  artworks,
  binder,
  designId,
  face,
  hasSwitched,
  leafNumber,
  onAdd,
  onOpen,
  saved,
}: ArtworkEditorProps) => {
  const others = artworks.filter(({ design }) => design.id !== designId);
  const taken = others.flatMap(({ design }) => design.region);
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
  } = useArtworkDesign(binder, face, saved?.design, taken);
  const binderHref = `/binders/${binder.id}`;
  const saving = useDesignSaving({
    binderId: binder.id,
    designId,
    faceId: face.id,
    image,
    initial: saved,
    settings: { framing: framingPercent, gapMode, region },
  });

  const leave = useLeaveGuard(saving.isChanged);
  const allTaken = artworks.flatMap(({ design }) => design.region);
  const canAdd =
    !saving.isSaving && getDefaultSelection(face, geometry, allTaken).length > 0;
  const openDesign = (id: string) => leave.guard(() => onOpen(id));

  const switcher =
    artworks.length > 0 ? (
      <DesignSwitcher
        artworks={artworks}
        canAdd={canAdd}
        currentId={designId}
        onAdd={() => leave.guard(onAdd)}
        onOpen={openDesign}
        shouldFocus={hasSwitched}
      />
    ) : null;
  const leaveDialog = leave.isConfirming ? (
    <LeaveDialog onCancel={leave.cancel} onConfirm={leave.confirm} />
  ) : null;

  return (
    <Page>
      <EditorHeading
        binderHref={binderHref}
        hasUnsavedChanges={saving.isChanged}
        leafNumber={leafNumber}
        side={face.side}
      />
      <EditorLayout>
        <PreviewStage>
          <ArtworkFace
            artworks={artworks}
            designId={designId}
            face={face}
            framing={framing}
            geometry={geometry}
            image={image}
            leafNumber={leafNumber}
            onOpen={openDesign}
            onToggle={togglePocket}
            plan={plan}
            region={region}
          />
        </PreviewStage>
        <Controls>
          {switcher}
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
            face={face}
            framing={framing}
            gapMode={gapMode}
            geometry={geometry}
            image={image}
            leafNumber={leafNumber}
            others={others}
            plan={plan}
          />
        </Controls>
      </EditorLayout>
      {leaveDialog}
    </Page>
  );
};
