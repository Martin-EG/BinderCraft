import { DoneMessage, WaitlistTitle } from './WaitlistForm.styles';

interface WaitlistDoneProps {
  readonly description: string;
  readonly title: string;
}

// The form that had the focus is gone, so the message takes it and is read aloud.
const takeFocus = (element: HTMLElement | null): void => element?.focus();

export const WaitlistDone = ({ description, title }: WaitlistDoneProps) => (
  <DoneMessage ref={takeFocus} role="status" tabIndex={-1}>
    <WaitlistTitle>{title}</WaitlistTitle>
    <p>{description}</p>
  </DoneMessage>
);
