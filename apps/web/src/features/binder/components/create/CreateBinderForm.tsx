'use client';

import { useRouter } from 'next/navigation';
import type { SubmitEvent } from 'react';
import { useState } from 'react';

import type { CoverColor, TemplateKey } from '@bindercraft/domain';
import {
  binderTemplates,
  getNewestTemplate,
  listNewestTemplates,
} from '@bindercraft/domain';
import { Button, ChoiceGroup, Page, PageTitle, TextField } from '@bindercraft/shared/ui';
import { SaveErrorNotice } from '@features/common/components/SaveErrorNotice';
import type { Messages } from '@i18n/types/messages';
import { useMessages } from '@i18n/useMessages';

import { isBinderNameValid } from '../../data/isBinderNameValid';
import { useCreateBinder } from '../../hooks/useCreateBinder';
import { TemplatePreview } from '../common/TemplatePreview';
import { CoverColorField } from '../cover/CoverColorField';
import { CoverFace } from '../cover/CoverFace';
import { CreateForm, FormCover } from './CreateBinderForm.styles';

const getTemplateChoices = (messages: Messages) =>
  listNewestTemplates(binderTemplates).map(({ geometry, key }) => ({
    value: key,
    label: messages.create.templates[key],
    description: messages.create.pockets(geometry.columns, geometry.rows),
    visual: <TemplatePreview geometry={geometry} />,
  }));

export const CreateBinderForm = () => {
  const messages = useMessages();
  const router = useRouter();
  const { error, isPending, mutate } = useCreateBinder();
  const [name, setName] = useState('');
  const [templateKey, setTemplateKey] = useState<TemplateKey>('standard-9');
  const [coverColor, setCoverColor] = useState<CoverColor>('cobalt');
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const isValid = isBinderNameValid(name);
  const nameError = hasSubmitted && !isValid ? messages.create.nameError : undefined;
  const saveError = (
    <SaveErrorNotice error={error} fallback={messages.library.actionError} />
  );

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
          choices={getTemplateChoices(messages)}
          legend={messages.create.template}
          onChange={setTemplateKey}
          value={templateKey}
        />
        <FormCover>
          <CoverFace
            binder={{
              coverCardId: null,
              coverColor,
              hasCoverTitle: true,
              leaves: [],
              name: name.trim() || messages.create.name,
              templateKey,
              templateVersion: getNewestTemplate(templateKey).version,
            }}
          />
          <CoverColorField onChange={setCoverColor} value={coverColor} />
        </FormCover>
        {saveError}
        <Button isLoading={isPending} type="submit">
          {messages.library.create}
        </Button>
      </CreateForm>
    </Page>
  );
};
