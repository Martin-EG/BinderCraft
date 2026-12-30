import { useMessages } from '@i18n/useMessages';

import { BinderFlip } from './BinderFlip';
import {
  BrandLink,
  HeroBand,
  HeroCopy,
  HeroLayout,
  HeroLede,
  HeroNote,
  HeroTitle,
} from './LandingHero.styles';
import { WaitlistForm } from './WaitlistForm';

export const WAITLIST_ID = 'waitlist';

export const LandingHero = () => {
  const { landing } = useMessages();

  return (
    <HeroBand>
      <HeroLayout>
        <BinderFlip />
        <HeroCopy>
          <div>
            <HeroTitle>{landing.title}</HeroTitle>
            <HeroLede>{landing.lede}</HeroLede>
          </div>
          <WaitlistForm action="join" consent={landing.consent} id={WAITLIST_ID} />
          <HeroNote>
            {landing.removal}{' '}
            <BrandLink href="/beta/privacy">{landing.privacyLink}</BrandLink>
          </HeroNote>
        </HeroCopy>
      </HeroLayout>
    </HeroBand>
  );
};
