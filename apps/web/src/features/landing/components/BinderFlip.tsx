import { useMessages } from '@i18n/useMessages';

import { facingPage, plannedPage, sceneCards } from '../data/pocketCards';
import {
  BinderCover,
  BinderSpread,
  LeafBack,
  LeafFront,
  TurningLeaf,
} from './BinderFlip.styles';
import { BinderPage } from './BinderPage';

export const BinderFlip = () => {
  const { landing } = useMessages();

  return (
    <BinderCover aria-label={landing.binderLabel} role="img">
      <BinderSpread>
        <BinderPage cards={plannedPage} side="left" />
        <BinderPage cards={sceneCards.right} hasLandscape side="right" />
        <TurningLeaf>
          <LeafFront>
            <BinderPage cards={facingPage} side="right" />
          </LeafFront>
          <LeafBack>
            <BinderPage cards={sceneCards.left} hasLandscape side="left" />
          </LeafBack>
        </TurningLeaf>
      </BinderSpread>
    </BinderCover>
  );
};
