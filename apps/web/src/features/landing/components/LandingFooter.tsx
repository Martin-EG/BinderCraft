import { useMessages } from '@i18n/useMessages';

import {
  AccentLink,
  FooterBand,
  FooterLayout,
  FooterLinks,
  FooterNote,
  FooterTitle,
} from './LandingFooter.styles';
import { WAITLIST_ID } from './LandingHero';
import { BrandLink } from './LandingHero.styles';

export const LandingFooter = () => {
  const { landing, legal } = useMessages();

  return (
    <FooterBand>
      <FooterLayout>
        <FooterTitle>{landing.closingTitle}</FooterTitle>
        <AccentLink href={`#${WAITLIST_ID}`}>{landing.join.title}</AccentLink>
        <FooterLinks aria-label={landing.footerLabel}>
          <BrandLink href="/login">{landing.signIn}</BrandLink>
          <BrandLink href="/privacy">{landing.privacyLink}</BrandLink>
          <BrandLink href="/terms">{legal.links.terms}</BrandLink>
          <BrandLink href="/support">{legal.links.support}</BrandLink>
        </FooterLinks>
        <FooterNote>{landing.independent}</FooterNote>
      </FooterLayout>
    </FooterBand>
  );
};
