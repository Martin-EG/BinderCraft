import { Fragment } from 'react';

import { Notice } from '@bindercraft/shared/ui';
import { useMessages } from '@i18n/useMessages';

import { toMegabytes } from '../data/toMegabytes';
import { useAccountUsage } from '../hooks/useAccountUsage';
import type { AccountUsage } from '../types/account';
import { AccountSection } from './AccountScreen.styles';
import { UsageList } from './UsageSummary.styles';

export const UsageSummary = () => {
  const { account, common } = useMessages();
  const { data: usage, isError } = useAccountUsage();

  const renderUsage = ({ binders, cards, storageBytes }: AccountUsage) => {
    const [used, limit] = [storageBytes.used, storageBytes.limit].map(toMegabytes);
    const rows = [
      [account.storage, account.storageUsed(used ?? 0, limit ?? 0)],
      [account.binders, account.itemsUsed(binders.used, binders.limit)],
      [account.cards, account.itemsUsed(cards.used, cards.limit)],
    ];
    return (
      <UsageList>
        {rows.map(([label, value]) => (
          <Fragment key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </Fragment>
        ))}
      </UsageList>
    );
  };

  const renderContent = () => {
    if (isError) return <Notice role="alert">{account.usageError}</Notice>;
    return usage ? renderUsage(usage) : <p role="status">{common.loading}</p>;
  };

  return (
    <AccountSection aria-labelledby="account-usage">
      <h2 id="account-usage">{account.usageTitle}</h2>
      {renderContent()}
    </AccountSection>
  );
};
