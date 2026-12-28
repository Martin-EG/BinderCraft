import { useState } from 'react';

import { Button } from '@bindercraft/shared/ui';
import { useMessages } from '@i18n/useMessages';

import { ReportDialog } from './ReportDialog';

interface ReportBinderProps {
  readonly token: string;
}

export const ReportBinder = ({ token }: ReportBinderProps) => {
  const { report } = useMessages();
  const [isOpen, setIsOpen] = useState(false);
  const dialog = isOpen ? (
    <ReportDialog onClose={() => setIsOpen(false)} token={token} />
  ) : null;

  return (
    <div>
      <Button onClick={() => setIsOpen(true)} variant="quiet">
        {report.action}
      </Button>
      {dialog}
    </div>
  );
};
