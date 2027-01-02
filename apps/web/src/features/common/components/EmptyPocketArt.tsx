import type { PocketSymbols } from '../types/pocket';
import {
  BinderHole,
  BinderHoles,
  BinderStrip,
  StripCard,
  StripNumber,
  StripPocket,
} from './EmptyPocketArt.styles';

interface EmptyPocketArtProps {
  readonly symbols: PocketSymbols;
}

export const EmptyPocketArt = ({
  symbols: [left, middle, right],
}: EmptyPocketArtProps) => (
  <BinderStrip aria-hidden="true">
    <BinderHoles>
      <BinderHole />
      <BinderHole />
      <BinderHole />
    </BinderHoles>
    <StripPocket>
      <StripCard $tone="coral">
        <StripNumber>{left}</StripNumber>
      </StripCard>
    </StripPocket>
    <StripPocket>
      <StripNumber>{middle}</StripNumber>
    </StripPocket>
    <StripPocket>
      <StripCard $tone="sky">
        <StripNumber>{right}</StripNumber>
      </StripCard>
    </StripPocket>
  </BinderStrip>
);
