import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Button } from '@bindercraft/shared/ui';
import { NavigationLink } from '@features/binder/components/common/NavigationLink';
import { messages } from '@i18n/messages';

import { LeaveDialog } from './LeaveDialog';

interface BackToBinderProps {
  readonly hasUnsavedChanges: boolean;
  readonly href: string;
}

export const BackToBinder = ({ hasUnsavedChanges, href }: BackToBinderProps) => {
  const router = useRouter();
  const [isConfirming, setIsConfirming] = useState(false);

  if (!hasUnsavedChanges) {
    return (
      <NavigationLink href={href} variant="secondary">
        {messages.artwork.back}
      </NavigationLink>
    );
  }

  const confirmation = isConfirming ? (
    <LeaveDialog
      onCancel={() => setIsConfirming(false)}
      onConfirm={() => router.push(href)}
    />
  ) : null;

  return (
    <>
      <Button onClick={() => setIsConfirming(true)} variant="secondary">
        {messages.artwork.back}
      </Button>
      {confirmation}
    </>
  );
};
