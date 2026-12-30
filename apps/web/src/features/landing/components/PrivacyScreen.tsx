'use client';

import { PageTitle } from '@bindercraft/shared/ui';
import { NavigationLink } from '@features/common/components/NavigationLink';
import { useMessages } from '@i18n/useMessages';

import { PrivacyHeading, PrivacyPage, PrivacySection } from './PrivacyScreen.styles';
import { WaitlistForm } from './WaitlistForm';

export const PrivacyScreen = () => {
  const { landing } = useMessages();
  const sections = [
    { text: landing.keepText, title: landing.keepTitle },
    { text: landing.useText, title: landing.useTitle },
    { text: landing.whereText, title: landing.whereTitle },
    { text: landing.removeText, title: landing.removeTitle },
  ];

  return (
    <PrivacyPage>
      <PageTitle>{landing.privacyTitle}</PageTitle>
      {sections.map(({ text, title }) => (
        <PrivacySection key={title}>
          <PrivacyHeading>{title}</PrivacyHeading>
          <p>{text}</p>
        </PrivacySection>
      ))}
      <WaitlistForm action="leave" />
      <NavigationLink href="/beta" size="compact" variant="quiet">
        {landing.privacyBack}
      </NavigationLink>
    </PrivacyPage>
  );
};
