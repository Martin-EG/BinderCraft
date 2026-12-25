import { useIsBelow } from '@bindercraft/shared/design';
import { usePageNavigation } from '@features/workspace/hooks/usePageNavigation';
import { useWorkspaceBinder } from '@features/workspace/hooks/useWorkspaceBinder';
import { useMessages } from '@i18n/useMessages';

import { AddLeafButton } from './AddLeafButton';
import { OpenCardsButton } from './OpenCardsButton';
import { Navigator, SpreadPosition } from './SpreadNavigator.styles';

export const SpreadNavigator = () => {
  const messages = useMessages();
  const { index, total } = usePageNavigation();
  const { isReadOnly } = useWorkspaceBinder();
  const hasSheet = useIsBelow('desktop');
  const cardsButton = hasSheet ? <OpenCardsButton /> : null;
  const editControls = isReadOnly ? null : (
    <>
      <AddLeafButton />
      {cardsButton}
    </>
  );

  return (
    <Navigator>
      <SpreadPosition aria-live="polite">
        {messages.workspace.spread(index + 1, total)}
      </SpreadPosition>
      {editControls}
    </Navigator>
  );
};
