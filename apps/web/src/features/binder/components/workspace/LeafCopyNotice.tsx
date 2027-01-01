import { useLeaveWarning } from '@bindercraft/shared/saving';
import { Notice } from '@bindercraft/shared/ui';
import { useMessages } from '@i18n/useMessages';

import { useLeafCopyStatus } from '../../hooks/useLeafCopyStatus';

export const LeafCopyNotice = () => {
  const { workspace } = useMessages();
  const { hasError, isCopying, isFaceCopy } = useLeafCopyStatus();
  useLeaveWarning(isCopying);

  if (isCopying) return <p role="status">{workspace.copyingArtwork}</p>;
  const error = isFaceCopy ? workspace.copyFaceError : workspace.copyArtworkError;
  return hasError ? <Notice role="alert">{error}</Notice> : null;
};
