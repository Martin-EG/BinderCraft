import { Button } from '@bindercraft/shared/ui';
import { useSpread } from '@features/workspace/hooks/useSpread';
import { useWorkspaceBinder } from '@features/workspace/hooks/useWorkspaceBinder';
import { useMessages } from '@i18n/useMessages';

import { useLeafActions } from '../../hooks/useLeafActions';
import { Navigator, SpreadPosition } from './SpreadNavigator.styles';

export const SpreadNavigator = () => {
  const messages = useMessages();
  const { goToSpread, index, total } = useSpread();
  const { addLeaf, canAdd } = useLeafActions();
  const { isReadOnly } = useWorkspaceBinder();
  const position = messages.workspace.spread(index + 1, total);
  const capacityNotice = canAdd ? null : <span>{messages.workspace.leafFull}</span>;
  const leafControls = isReadOnly ? null : (
    <>
      <Button disabled={!canAdd} onClick={addLeaf} variant="quiet">
        {messages.workspace.addLeaf}
      </Button>
      {capacityNotice}
    </>
  );

  return (
    <Navigator aria-label={position}>
      <Button
        disabled={index === 0}
        onClick={() => goToSpread(index - 1)}
        variant="secondary"
      >
        {messages.workspace.previous}
      </Button>
      <SpreadPosition aria-live="polite">{position}</SpreadPosition>
      <Button
        disabled={index === total - 1}
        onClick={() => goToSpread(index + 1)}
        variant="secondary"
      >
        {messages.workspace.next}
      </Button>
      {leafControls}
    </Navigator>
  );
};
