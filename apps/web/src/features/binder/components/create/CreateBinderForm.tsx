'use client';

import { useRouter } from 'next/navigation';
import type { SubmitEvent } from 'react';
import { useState } from 'react';

import type { CoverColor, TemplateKey } from '@bindercraft/domain';
import { binderTemplates } from '@bindercraft/domain';
import { Button, ChoiceGroup, TextField } from '@bindercraft/shared/ui';
import { messages } from '@i18n/messages';

import { isBinderNameValid } from '../../data/isBinderNameValid';
import { useCreateBinder } from '../../hooks/useCreateBinder';
import { Notice, Page, PageTitle } from '../common/Page.styles';
import { TemplatePreview } from '../common/TemplatePreview';
import { ColorSwatch, CreateForm } from './CreateBinderForm.styles';

const templateChoices = binderTemplates.map(({ geometry, key, name }) => ({
  value: key,
  label: name,
  description: messages.create.pockets(geometry.columns, geometry.rows),
  visual: <TemplatePreview geometry={geometry} />,
}));

const coverColors: readonly CoverColor[] = [
  'cobalt',
  'crimson',
  'forest',
  'graphite',
  'violet',
];
const coverChoices = coverColors.map((color) => ({
  value: color,
  label: messages.create.colors[color],
  visual: <ColorSwatch $color={color} />,
}));

export const CreateBinderForm = () => {
  const router = useRouter();
  const { isError, isPending, mutate } = useCreateBinder();
  const [name, setName] = useState('');
  const [templateKey, setTemplateKey] = useState<TemplateKey>('standard-9');
  const [coverColor, setCoverColor] = useState<CoverColor>('cobalt');
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const isValid = isBinderNameValid(name);
  const nameError = hasSubmitted && !isValid ? messages.create.nameError : undefined;
  const saveError = isError ? (
    <Notice role="alert">{messages.library.actionError}</Notice>
  ) : null;

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setHasSubmitted(true);
    if (!isValid) return;
    mutate(
      { coverColor, name, templateKey },
      { onSuccess: ({ id }) => router.push(`/binders/${id}`) },
    );
  };

  return (
    <Page>
      <PageTitle>{messages.create.title}</PageTitle>
      <CreateForm noValidate onSubmit={handleSubmit}>
        <TextField
          autoComplete="off"
          error={nameError}
          label={messages.create.name}
          onChange={(event) => setName(event.target.value)}
          placeholder={messages.create.namePlaceholder}
          value={name}
        />
        <ChoiceGroup
          choices={templateChoices}
          legend={messages.create.template}
          onChange={setTemplateKey}
          value={templateKey}
        />
        <ChoiceGroup
          choices={coverChoices}
          legend={messages.create.cover}
          onChange={setCoverColor}
          value={coverColor}
        />
        {saveError}
        <Button isLoading={isPending} type="submit">
          {messages.library.create}
        </Button>
      </CreateForm>
    </Page>
  );
};
