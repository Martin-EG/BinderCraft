'use client';

import type { SubmitEvent } from 'react';
import { useId, useState } from 'react';

import { Notice, TextField } from '@bindercraft/shared/ui';
import { useMessages } from '@i18n/useMessages';

import { isWaitlistEmail } from '../data/isWaitlistEmail';
import { useWaitlistRequest } from '../hooks/useWaitlistRequest';
import type { WaitlistAction } from '../types/waitlist';
import { WaitlistDone } from './WaitlistDone';
import {
  AccentButton,
  ConsentText,
  TrapField,
  WaitlistFields,
  WaitlistPanel,
  WaitlistTitle,
} from './WaitlistForm.styles';

interface WaitlistFormProps {
  readonly action: WaitlistAction;
  readonly consent?: string;
  readonly id?: string;
}

export const WaitlistForm = ({ action, consent, id }: WaitlistFormProps) => {
  const { landing } = useMessages();
  const titleId = useId();
  const [email, setEmail] = useState('');
  const [trap, setTrap] = useState('');
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const { errorCode, isDone, isPending, send } = useWaitlistRequest(action);
  const { done, doneTitle, submit, title } = landing[action];
  const isInvalid = hasSubmitted && !isWaitlistEmail(email);
  const errorNotice = errorCode ? (
    <Notice role="alert">{landing.errors[errorCode]}</Notice>
  ) : null;

  const consentElement = consent ? <ConsentText>{consent}</ConsentText> : null;

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setHasSubmitted(true);
    if (isWaitlistEmail(email) && !isPending) send({ email: email.trim(), trap });
  };

  const content = isDone ? (
    <WaitlistDone description={done(email.trim())} title={doneTitle} />
  ) : (
    <>
      <WaitlistTitle id={titleId}>{title}</WaitlistTitle>
      <WaitlistFields aria-labelledby={titleId} noValidate onSubmit={handleSubmit}>
        <TextField
          autoComplete="email"
          error={isInvalid ? landing.emailInvalid : undefined}
          label={landing.email}
          name="email"
          onChange={({ target }) => setEmail(target.value)}
          type="email"
          value={email}
        />
        <TrapField
          aria-hidden="true"
          autoComplete="off"
          name="topic"
          onChange={({ target }) => setTrap(target.value)}
          tabIndex={-1}
          value={trap}
        />
        {consentElement}
        {errorNotice}
        <AccentButton isLoading={isPending} type="submit">
          {submit}
        </AccentButton>
      </WaitlistFields>
    </>
  );

  return <WaitlistPanel id={id}>{content}</WaitlistPanel>;
};
