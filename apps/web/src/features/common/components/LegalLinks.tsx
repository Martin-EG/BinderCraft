import { useMessages } from '@i18n/useMessages';

import { LegalLink, LegalNavigation } from './LegalLinks.styles';

const documents = ['privacy', 'terms', 'support'] as const;

export const LegalLinks = () => {
  const { legal } = useMessages();
  return (
    <LegalNavigation aria-label={legal.navigation}>
      {documents.map((document) => (
        <LegalLink href={`/${document}`} key={document}>
          {legal.links[document]}
        </LegalLink>
      ))}
    </LegalNavigation>
  );
};
