import { useState } from 'react';

import {
  Button,
  ChoiceGroup,
  DialogActions,
  DialogForm,
  Notice,
  TextAreaField,
} from '@bindercraft/shared/ui';
import { REPORT_REASONS } from '@features/common/data/reportReasons';
import type { ReportReason } from '@features/common/types/report';
import { useMessages } from '@i18n/useMessages';

import { REPORT_DETAILS_LENGTH } from '../data/reportSchema';
import type { BinderReport } from '../types/report';
import { ShareNote } from './ShareDialog.styles';

interface ReportFormProps {
  readonly hasError: boolean;
  readonly isPending: boolean;
  readonly onCancel: () => void;
  readonly onSend: (report: BinderReport) => void;
}

export const ReportForm = ({
  hasError,
  isPending,
  onCancel,
  onSend,
}: ReportFormProps) => {
  const { common, report } = useMessages();
  const [reason, setReason] = useState<ReportReason | ''>('');
  const [details, setDetails] = useState('');
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const isMissing = hasSubmitted && reason === '';
  const errorMessage = isMissing ? report.reasonMissing : report.error;
  const errorNotice =
    isMissing || hasError ? <Notice role="alert">{errorMessage}</Notice> : null;

  return (
    <DialogForm
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        setHasSubmitted(true);
        if (reason && !isPending) onSend({ details, reason });
      }}
    >
      <ChoiceGroup<ReportReason | ''>
        choices={REPORT_REASONS.map((value) => ({ label: report.reasons[value], value }))}
        disabled={isPending}
        legend={report.reason}
        onChange={setReason}
        value={reason}
      />
      <TextAreaField
        disabled={isPending}
        label={reason === 'rights' ? report.rightsDetails : report.details}
        maxLength={REPORT_DETAILS_LENGTH}
        onChange={({ target }) => setDetails(target.value)}
        value={details}
      />
      <ShareNote>{report.privacy}</ShareNote>
      {errorNotice}
      <DialogActions>
        <Button disabled={isPending} onClick={onCancel} variant="secondary">
          {common.cancel}
        </Button>
        <Button isLoading={isPending} type="submit">
          {report.send}
        </Button>
      </DialogActions>
    </DialogForm>
  );
};
