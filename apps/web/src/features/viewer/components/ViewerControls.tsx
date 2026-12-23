import { Button } from '@bindercraft/shared/ui';
import type { Messages } from '@i18n/types/messages';
import { useMessages } from '@i18n/useMessages';

import type { ViewStep } from '../types/viewer';
import { ControlBar } from './BinderViewer.styles';

interface ViewerControlsProps {
  readonly isOpen: boolean;
  readonly isZoomed: boolean;
  readonly onPan: (step: ViewStep) => void;
  readonly onReset: () => void;
  readonly onToggle: () => void;
  readonly onZoom: (factor: number) => void;
}

const ZOOM_STEP = 1.25;
const getMoves = (messages: Messages) => [
  { label: messages.viewer.moveLeft, step: { x: -1, y: 0 } },
  { label: messages.viewer.moveRight, step: { x: 1, y: 0 } },
  { label: messages.viewer.moveUp, step: { x: 0, y: 1 } },
  { label: messages.viewer.moveDown, step: { x: 0, y: -1 } },
];

export const ViewerControls = ({
  isOpen,
  isZoomed,
  onPan,
  onReset,
  onToggle,
  onZoom,
}: ViewerControlsProps) => {
  const messages = useMessages();
  const moveActions = getMoves(messages).map(({ label, step }) => ({
    label,
    run: () => onPan(step),
  }));
  const actions = [
    { label: isOpen ? messages.viewer.close : messages.viewer.open, run: onToggle },
    { label: messages.viewer.zoomIn, run: () => onZoom(ZOOM_STEP) },
    { label: messages.viewer.zoomOut, run: () => onZoom(1 / ZOOM_STEP) },
    { label: messages.viewer.reset, run: onReset },
    ...(isZoomed ? moveActions : []),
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
