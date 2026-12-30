import {
  BinderHole,
  BinderHoles,
  BinderStrip,
  StripCard,
  StripNumber,
  StripPocket,
} from './EmptyPocketArt.styles';

export const EmptyPocketArt = () => (
  <BinderStrip aria-hidden="true">
    <BinderHoles>
      <BinderHole />
      <BinderHole />
      <BinderHole />
    </BinderHoles>
    <StripPocket>
      <StripCard $tone="coral">
        <StripNumber>4</StripNumber>
      </StripCard>
    </StripPocket>
    <StripPocket>
      <StripNumber>0</StripNumber>
    </StripPocket>
    <StripPocket>
      <StripCard $tone="sky">
        <StripNumber>4</StripNumber>
      </StripCard>
    </StripPocket>
  </BinderStrip>
);
