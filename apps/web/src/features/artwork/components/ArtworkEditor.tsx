import type { Binder, PageFace } from '@bindercraft/domain';
import { Page } from '@bindercraft/shared/ui';

import { getDefaultSelection } from '../data/getDefaultSelection';
import { useDesignSaving } from '../hooks/useDesignSaving';
import { useLeaveGuard } from '../hooks/useLeaveGuard';
import { useStudio } from '../hooks/useStudio';
import type { FaceArtwork, SavedDesign } from '../types/design';
import { Controls, EditorLayout, PreviewStage } from './ArtworkEditor.styles';
import { ArtworkFace } from './ArtworkFace';
import { DesignActions } from './DesignActions';
import { DesignControls } from './DesignControls';
import { DesignSwitcher } from './DesignSwitcher';
import { EditorHeading } from './EditorHeading';
import { ExportPanel } from './ExportPanel';
import { LayerDragArea } from './LayerDragArea';
import { LeaveDialog } from './LeaveDialog';
import { ZoomStage } from './ZoomStage';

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
  const studio = useStudio({ binder, face, saved, taken });
  const { gapMode, geometry, plan, region, stack } = studio;
  const { layers } = stack;
  const binderHref = `/binders/${binder.id}`;
  const saving = useDesignSaving({
    binderId: binder.id,
    designId,
    faceId: face.id,
    initial: saved,
    layers,
    layout: { gapMode, region },
    plan,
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
        history={studio.history}
        leafNumber={leafNumber}
        side={face.side}
      />
      <EditorLayout>
        <PreviewStage>
          <ZoomStage geometry={geometry} plan={plan}>
            <LayerDragArea
              geometry={geometry}
              plan={plan}
              selected={stack.selected}
              stack={stack}
            >
              <ArtworkFace
                artworks={artworks}
                designId={designId}
                face={face}
                geometry={geometry}
                layers={layers}
                leafNumber={leafNumber}
                onOpen={openDesign}
                onToggle={studio.togglePocket}
                plan={plan}
                region={region}
              />
            </LayerDragArea>
          </ZoomStage>
        </PreviewStage>
        <Controls>
          {switcher}
          <DesignControls face={face} studio={studio} />
          <DesignActions binderHref={binderHref} saving={saving} />
          <ExportPanel
            binder={binder}
            face={face}
            gapMode={gapMode}
            geometry={geometry}
            layers={layers}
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
