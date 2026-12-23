import { useState } from 'react';

import type { Binder, PageFace } from '@bindercraft/domain';
import type { CropPlan, PocketGridGeometry } from '@bindercraft/geometry';
import type { GapMode, PaperKey } from '@bindercraft/print';
import { Button, ChoiceGroup } from '@bindercraft/shared/ui';
import { Notice } from '@features/binder/components/common/Page.styles';
import type { Messages } from '@i18n/types/messages';
import { useMessages } from '@i18n/useMessages';

import { toEditedPrintDesign } from '../data/toEditedPrintDesign';
import { toSavedPrintDesign } from '../data/toSavedPrintDesign';
import { useArtworkExport } from '../hooks/useArtworkExport';
import type { FaceArtwork } from '../types/design';
import type { EditedLayer } from '../types/layer';
import type { PrintScope } from '../types/print';
import { Panel, PanelNote, PanelTitle } from './Panel.styles';
import { ResolutionNote } from './ResolutionNote';

interface ExportPanelProps {
  readonly binder: Binder;
  readonly face: PageFace;
  readonly gapMode: GapMode;
  readonly geometry: PocketGridGeometry;
  readonly layers: readonly EditedLayer[];
  readonly leafNumber: number;
  readonly others: readonly FaceArtwork[];
  readonly plan: CropPlan | null;
}

const getPaperChoices = (messages: Messages) =>
  (['letter', 'a4'] as const).map((value) => ({
    value,
    label: messages.artwork.papers[value],
  }));

const getScopeChoices = (messages: Messages) =>
  (['page', 'design'] as const).map((value) => ({
    value,
    label: messages.artwork.printScopes[value],
  }));

const getDownloads = (messages: Messages) =>
  [
    { format: 'pdf', label: messages.artwork.downloadPdf, variant: 'primary' },
    { format: 'zip', label: messages.artwork.downloadZip, variant: 'secondary' },
  ] as const;

export const ExportPanel = ({
  binder,
  face,
  gapMode,
  geometry,
  layers,
  leafNumber,
  others,
  plan,
}: ExportPanelProps) => {
  const messages = useMessages();
  const [paper, setPaper] = useState<PaperKey>('letter');
  const [scope, setScope] = useState<PrintScope>('page');
  const { isError, isPending, mutate, variables } = useArtworkExport();
  const edited = toEditedPrintDesign({ gapMode, layers, plan });
  const saved = others.flatMap(
    ({ design }) => toSavedPrintDesign(design, face, geometry) ?? [],
  );
  const designs = [...(edited ? [edited] : []), ...(scope === 'page' ? saved : [])];
  const insertCount = designs.reduce(
    (sum, { plan: { windows } }) => sum + windows.length,
    0,
  );
  const isReady = designs.length > 0;

  const getReadiness = (): string => {
    if (isReady) return messages.artwork.insertCount(insertCount);
    return plan?.windows.length ? messages.artwork.noImage : messages.artwork.noInserts;
  };

  const scopeChoice =
    saved.length > 0 ? (
      <ChoiceGroup
        choices={getScopeChoices(messages)}
        legend={messages.artwork.printScope}
        onChange={setScope}
        value={scope}
      />
    ) : null;
  const resolutionNote = isReady ? <ResolutionNote designs={designs} /> : null;
  const errorNotice = isError ? (
    <Notice role="alert">{messages.artwork.exportError}</Notice>
  ) : null;

  return (
    <Panel aria-label={messages.artwork.exportTitle}>
      <PanelTitle>{messages.artwork.exportTitle}</PanelTitle>
      <PanelNote>{messages.artwork.exportNotice}</PanelNote>
      {scopeChoice}
      <ChoiceGroup
        choices={getPaperChoices(messages)}
        legend={messages.artwork.paper}
        onChange={setPaper}
        value={paper}
      />
      <p role="status">{getReadiness()}</p>
      {resolutionNote}
      {errorNotice}
      {getDownloads(messages).map(({ format, label, variant }) => (
        <Button
          disabled={!isReady || isPending}
          isLoading={isPending && variables.format === format}
          key={format}
          onClick={() =>
            mutate({ binder, designs, format, leafNumber, paper, side: face.side })
          }
          variant={variant}
        >
          {label}
        </Button>
      ))}
    </Panel>
  );
};
