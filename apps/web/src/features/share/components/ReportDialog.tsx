import { Button, Dialog, DialogActions } from '@bindercraft/shared/ui';
import { useMessages } from '@i18n/useMessages';

import { useReportBinder } from '../hooks/useReportBinder';
import { ReportForm } from './ReportForm';
import { ShareContent } from './ShareDialog.styles';

interface ReportDialogProps {
  readonly onClose: () => void;
  readonly token: string;
}

export const ReportDialog = ({ onClose, token }: ReportDialogProps) => {
  const { common, report } = useMessages();
  const { isError, isPending, isSuccess, mutate } = useReportBinder(token);
  const content = isSuccess ? (
    <ShareContent>
      <p role="status">{report.sent}</p>
      <DialogActions>
        <Button onClick={onClose}>{common.close}</Button>
      </DialogActions>
    </ShareContent>
  ) : (
    <ReportForm
      hasError={isError}
      isPending={isPending}
      onCancel={onClose}
      onSend={mutate}
    />
  );

  return (
    <Dialog onClose={onClose} title={report.title}>
      {content}
    </Dialog>
  );
};
