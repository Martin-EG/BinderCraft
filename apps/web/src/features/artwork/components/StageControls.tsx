import { Button, Icon } from '@bindercraft/shared/ui';
import type { Messages } from '@i18n/types/messages';
import { useMessages } from '@i18n/useMessages';

import { MAX_STAGE_ZOOM, MIN_STAGE_ZOOM } from '../data/stageZoom';
import type { StageStep } from '../types/stage';
import { StageBar, ZoomLevel } from './ZoomStage.styles';

interface StageControlsProps {
  readonly canFit: boolean;
  readonly onFit: () => void;
  readonly onPan: (x: number, y: number) => void;
  readonly onReset: () => void;
  readonly onStep: (step: StageStep) => void;
  readonly zoom: number;
}

const getMoves = ({ stage }: Messages) =>
  [
    { icon: 'chevronLeft', label: stage.moveLeft, x: -1, y: 0 },
    { icon: 'chevronRight', label: stage.moveRight, x: 1, y: 0 },
    { icon: 'chevronUp', label: stage.moveUp, x: 0, y: -1 },
    { icon: 'chevronDown', label: stage.moveDown, x: 0, y: 1 },
  ] as const;

export const StageControls = ({
  canFit,
  onFit,
  onPan,
  onReset,
  onStep,
  zoom,
}: StageControlsProps) => {
  const messages = useMessages();
  const { stage } = messages;
  const isZoomed = zoom > MIN_STAGE_ZOOM;
  const moves = isZoomed
    ? getMoves(messages).map(({ icon, label, x, y }) => (
        <Button
          aria-label={label}
          key={icon}
          onClick={() => onPan(x, y)}
          size="compact"
          title={label}
          variant="secondary"
        >
          <Icon name={icon} />
        </Button>
      ))
    : null;

  return (
    <StageBar aria-label={stage.controls} role="group">
      <Button
        aria-label={stage.zoomOut}
        disabled={!isZoomed}
        onClick={() => onStep(-1)}
        size="compact"
        title={stage.zoomOut}
        variant="secondary"
      >
        <Icon name="minus" />
      </Button>
      <ZoomLevel aria-live="polite">{stage.zoom(zoom)}</ZoomLevel>
      <Button
        aria-label={stage.zoomIn}
        disabled={zoom >= MAX_STAGE_ZOOM}
        onClick={() => onStep(1)}
        size="compact"
        title={stage.zoomIn}
        variant="secondary"
      >
        <Icon name="plus" />
      </Button>
      <Button disabled={!canFit} onClick={onFit} size="compact" variant="secondary">
        {stage.fit}
      </Button>
      <Button disabled={!isZoomed} onClick={onReset} size="compact" variant="secondary">
        {stage.wholePage}
      </Button>
      {moves}
    </StageBar>
  );
};
