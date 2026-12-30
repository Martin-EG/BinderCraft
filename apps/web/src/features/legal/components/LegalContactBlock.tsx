import { useMessages } from '@i18n/useMessages';

import type { LegalContact } from '../types/contact';
import { LegalBlock } from './LegalScreen.styles';

interface LegalContactBlockProps {
  readonly contact: LegalContact;
}

export const LegalContactBlock = ({ contact }: LegalContactBlockProps) => {
  const { legal } = useMessages();
  const { operator, supportEmail } = contact;
  const operatorLine = operator ? <p>{legal.operator(operator)}</p> : null;
  const emailLine = supportEmail ? (
    <p>
      {legal.contactEmail} <a href={`mailto:${supportEmail}`}>{supportEmail}</a>
    </p>
  ) : (
    <p>{legal.contactMissing}</p>
  );

  return (
    <LegalBlock>
      <h2>{legal.contactTitle}</h2>
      {operatorLine}
      {emailLine}
    </LegalBlock>
  );
};
