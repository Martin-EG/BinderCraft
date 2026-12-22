import type { ComponentProps } from 'react';

import type { FaceSide } from '@bindercraft/domain';
import { HistoryButtons } from '@features/binder/components/common/HistoryButtons';
import { PageHeading } from '@features/binder/components/common/Page.styles';
import { HeaderControls } from '@features/binder/components/workspace/WorkspaceHeader.styles';
import { messages } from '@i18n/messages';

import { EditorSubtitle, EditorTitle } from './ArtworkEditor.styles';
import { BackToBinder } from './BackToBinder';

interface EditorHeadingProps {
  readonly binderHref: string;
  readonly hasUnsavedChanges: boolean;
  readonly history: ComponentProps<typeof HistoryButtons>;
  readonly leafNumber: number;
  readonly side: FaceSide;
}

export const EditorHeading = ({
  binderHref,
  hasUnsavedChanges,
  history,
  leafNumber,
  side,
}: EditorHeadingProps) => (
  <PageHeading>
    <div>
      <EditorTitle>{messages.artwork.title}</EditorTitle>
      <EditorSubtitle>{messages.artwork.subtitle(leafNumber, side)}</EditorSubtitle>
    </div>
    <HeaderControls>
      <HistoryButtons {...history} />
      <BackToBinder hasUnsavedChanges={hasUnsavedChanges} href={binderHref} />
    </HeaderControls>
  </PageHeading>
);
