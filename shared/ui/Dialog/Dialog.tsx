import { useEffect, useId, useRef } from 'react';

import { DialogTitle, StyledDialog } from './Dialog.styles';
import type { DialogProps } from './Dialog.types';

export const Dialog = ({ children, onClose, title }: DialogProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <StyledDialog
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      ref={dialogRef}
    >
      <DialogTitle id={titleId}>{title}</DialogTitle>
      {children}
    </StyledDialog>
  );
};
