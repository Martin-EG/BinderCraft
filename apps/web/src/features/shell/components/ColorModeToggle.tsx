import { useColorMode } from '@bindercraft/shared/design';
import { Button } from '@bindercraft/shared/ui';
import { useMessages } from '@i18n/useMessages';

export const ColorModeToggle = () => {
  const messages = useMessages();
  const { mode, toggleMode } = useColorMode();
  const isDark = mode === 'dark';
  const indicator = isDark ? '●' : '○';

  return (
    <Button aria-pressed={isDark} onClick={toggleMode} size="compact" variant="quiet">
      <span aria-hidden>{indicator}</span>
      {messages.shell.darkTheme}
    </Button>
  );
};
