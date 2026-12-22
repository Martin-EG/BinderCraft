import type { FaceSide } from '@bindercraft/domain';
import { PageHeading } from '@features/binder/components/common/Page.styles';
import { messages } from '@i18n/messages';

import { EditorSubtitle, EditorTitle } from './ArtworkEditor.styles';
import { BackToBinder } from './BackToBinder';

interface EditorHeadingProps {
  readonly binderHref: string;
  readonly hasUnsavedChanges: boolean;
  readonly leafNumber: number;
  readonly side: FaceSide;
}

export const EditorHeading = ({
  binderHref,
  hasUnsavedChanges,
  leafNumber,
  side,
}: EditorHeadingProps) => (
  <PageHeading>
    <div>
      <EditorTitle>{messages.artwork.title}</EditorTitle>
      <EditorSubtitle>{messages.artwork.subtitle(leafNumber, side)}</EditorSubtitle>
    </div>
    <BackToBinder hasUnsavedChanges={hasUnsavedChanges} href={binderHref} />
  </PageHeading>
);
