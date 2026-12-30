'use client';

import type { ReactNode } from 'react';
import { use } from 'react';

import { Page, PageTitle } from '@bindercraft/shared/ui';
import { LegalLinks } from '@features/common/components/LegalLinks';
import { LocaleContext } from '@i18n/localeContext';
import type { LegalDocumentKind } from '@i18n/types/legal';
import { useMessages } from '@i18n/useMessages';

import { getUpdatedDate } from '../data/legalDates';
import type { LegalContact } from '../types/contact';
import { LegalContactBlock } from './LegalContactBlock';
import { LegalArticle, LegalNote } from './LegalScreen.styles';
import { LegalSectionView } from './LegalSectionView';

interface LegalScreenProps {
  readonly children?: ReactNode;
  readonly contact: LegalContact;
  readonly kind: LegalDocumentKind;
}

export const LegalScreen = ({ children, contact, kind }: LegalScreenProps) => {
  const { legal } = useMessages();
  const { locale } = use(LocaleContext);
  const { intro, sections, title } = legal.documents[kind];
  const date = getUpdatedDate(kind, locale);
  const updated = date ? <LegalNote>{legal.updated(date)}</LegalNote> : null;

  return (
    <>
      <Page>
        <LegalArticle>
          <PageTitle>{title}</PageTitle>
          {updated}
          <p>{intro}</p>
          {sections.map((section) => (
            <LegalSectionView key={section.title} section={section} />
          ))}
          {children}
          <LegalContactBlock contact={contact} />
        </LegalArticle>
      </Page>
      <LegalLinks />
    </>
  );
};
