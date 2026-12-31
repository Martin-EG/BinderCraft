'use client';

import { useState } from 'react';

import { Button, Page, PageHeading, PageTitle } from '@bindercraft/shared/ui';
import { LegalLinks } from '@features/common/components/LegalLinks';
import { useMessages } from '@i18n/useMessages';

import { useAccountEmail } from '../hooks/useAccountEmail';
import { AccountEmail, AccountSection } from './AccountScreen.styles';
import { DeleteAccountDialog } from './DeleteAccountDialog';
import { UsageSummary } from './UsageSummary';

export const AccountScreen = () => {
  const { account } = useMessages();
  const email = useAccountEmail();
  const [isDeleting, setIsDeleting] = useState(false);
  const signedInAs = email ? (
    <AccountEmail>{account.signedInAs(email)}</AccountEmail>
  ) : null;
  const dialog = isDeleting ? (
    <DeleteAccountDialog onCancel={() => setIsDeleting(false)} />
  ) : null;

  return (
    <Page>
      <PageHeading>
        <PageTitle>{account.title}</PageTitle>
      </PageHeading>
      {signedInAs}
      <UsageSummary />
      <AccountSection aria-labelledby="delete-account">
        <h2 id="delete-account">{account.deleteTitle}</h2>
        <p>{account.deleteDescription}</p>
        <p>{account.keepFirst}</p>
        <Button onClick={() => setIsDeleting(true)} variant="danger">
          {account.delete}
        </Button>
      </AccountSection>
      <LegalLinks />
      {dialog}
    </Page>
  );
};
