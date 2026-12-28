import { Notice } from '@bindercraft/shared/ui';
import { useMessages } from '@i18n/useMessages';

import { getLimitCode } from '../data/getLimitCode';

interface SaveErrorNoticeProps {
  readonly error: Error | null;
  readonly fallback: string;
}

export const SaveErrorNotice = ({ error, fallback }: SaveErrorNoticeProps) => {
  const { limits } = useMessages();
  if (!error) return null;
  const limitCode = getLimitCode(error);

  return <Notice role="alert">{limitCode ? limits[limitCode] : fallback}</Notice>;
};
