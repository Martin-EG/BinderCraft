import { Button } from '@bindercraft/shared/ui';
import { messages } from '@i18n/messages';

import { ControlBar } from './BinderViewer.styles';

interface ViewerControlsProps {
  readonly isOpen: boolean;
  readonly onReset: () => void;
  readonly onToggle: () => void;
  readonly onZoom: (factor: number) => void;
}

const ZOOM_STEP = 1.25;

export const ViewerControls = ({
  isOpen,
  onReset,
  onToggle,
  onZoom,
}: ViewerControlsProps) => {
  const actions = [
    { label: isOpen ? messages.viewer.close : messages.viewer.open, run: onToggle },
    { label: messages.viewer.zoomIn, run: () => onZoom(ZOOM_STEP) },
    { label: messages.viewer.zoomOut, run: () => onZoom(1 / ZOOM_STEP) },
    { label: messages.viewer.reset, run: onReset },
  ];

  return (
    <ControlBar>
      {actions.map(({ label, run }) => (
        <Button key={label} onClick={run} size="compact" variant="secondary">
          {label}
        </Button>
      ))}
    </ControlBar>
  );
};
