import { useState } from 'react';

import type { Binder, FaceSide } from '@bindercraft/domain';
import type { ArtworkFraming, CropPlan } from '@bindercraft/geometry';
import type { GapMode, PaperKey } from '@bindercraft/print';
import { Button, ChoiceGroup } from '@bindercraft/shared/ui';
import { Notice } from '@features/binder/components/common/Page.styles';
import { messages } from '@i18n/messages';

import { useArtworkExport } from '../hooks/useArtworkExport';
import type { ArtworkImage, ExportFormat } from '../types/artwork';
import { Panel, PanelNote, PanelTitle } from './Panel.styles';
import { ResolutionNote } from './ResolutionNote';

interface ExportPanelProps {
  readonly binder: Binder;
  readonly framing: ArtworkFraming;
  readonly gapMode: GapMode;
  readonly image: ArtworkImage | null;
  readonly leafNumber: number;
  readonly plan: CropPlan | null;
  readonly side: FaceSide;
}

const paperChoices = (['letter', 'a4'] as const).map((value) => ({
  value,
  label: messages.artwork.papers[value],
}));

const downloads = [
  { format: 'pdf', label: messages.artwork.downloadPdf, variant: 'primary' },
  { format: 'zip', label: messages.artwork.downloadZip, variant: 'secondary' },
] as const;

export const ExportPanel = ({
  binder,
  framing,
  gapMode,
  image,
  leafNumber,
  plan,
  side,
}: ExportPanelProps) => {
  const [paper, setPaper] = useState<PaperKey>('letter');
  const { isError, isPending, mutate, variables } = useArtworkExport();
  const insertCount = plan?.windows.length ?? 0;
  const isReady = image !== null && insertCount > 0;

  const exportArtwork = (format: ExportFormat) => {
    if (!image || !plan) return;
    mutate({
      binder,
      format,
      framing,
      leafNumber,
      plan,
      settings: { gapMode, paper },
      side,
      source: image.source,
    });
  };

  const getReadiness = (): string => {
    if (insertCount === 0) return messages.artwork.noInserts;
    return image ? messages.artwork.insertCount(insertCount) : messages.artwork.noImage;
  };

  const resolutionNote =
    isReady && plan ? (
      <ResolutionNote framing={framing} masterMm={plan.masterMm} source={image.source} />
    ) : null;
  const errorNotice = isError ? (
    <Notice role="alert">{messages.artwork.exportError}</Notice>
  ) : null;

  return (
    <Panel aria-label={messages.artwork.exportTitle}>
      <PanelTitle>{messages.artwork.exportTitle}</PanelTitle>
      <PanelNote>{messages.artwork.exportNotice}</PanelNote>
      <ChoiceGroup
        choices={paperChoices}
        legend={messages.artwork.paper}
        onChange={setPaper}
        value={paper}
      />
      <p role="status">{getReadiness()}</p>
      {resolutionNote}
      {errorNotice}
      {downloads.map(({ format, label, variant }) => (
        <Button
          disabled={!isReady || isPending}
          isLoading={isPending && variables.format === format}
          key={format}
          onClick={() => exportArtwork(format)}
          variant={variant}
        >
          {label}
        </Button>
      ))}
    </Panel>
  );
};
