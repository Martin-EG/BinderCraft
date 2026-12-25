import { Icon } from '@bindercraft/shared/ui';
import { usePageNavigation } from '@features/workspace/hooks/usePageNavigation';
import { useMessages } from '@i18n/useMessages';

import { FloatingButton, RoundButton } from './TurnButton.styles';

interface TurnButtonProps {
  readonly direction: 'back' | 'forward';
  readonly isFloating?: boolean;
}

export const TurnButton = ({ direction, isFloating = false }: TurnButtonProps) => {
  const messages = useMessages();
  const { canGoBack, canGoForward, goBack, goForward } = usePageNavigation();
  const { icon, isEnabled, label, turn } =
    direction === 'back'
      ? {
          icon: 'chevronLeft' as const,
          isEnabled: canGoBack,
          label: messages.workspace.previous,
          turn: goBack,
        }
      : {
          icon: 'chevronRight' as const,
          isEnabled: canGoForward,
          label: messages.workspace.next,
          turn: goForward,
        };
  const TurnControl = isFloating ? FloatingButton : RoundButton;

  return (
    <TurnControl
      aria-label={label}
      disabled={!isEnabled}
      onClick={turn}
      variant={isFloating ? 'secondary' : 'quiet'}
    >
      <Icon name={icon} />
    </TurnControl>
  );
};
