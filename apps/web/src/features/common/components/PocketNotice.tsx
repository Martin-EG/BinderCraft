import type { ReactNode } from 'react';

import { PageTitle } from '@bindercraft/shared/ui';

import type { PocketSymbols } from '../types/pocket';
import { EmptyPocketArt } from './EmptyPocketArt';
import { NoticeDescription, NoticePage } from './PocketNotice.styles';

interface PocketNoticeProps {
  readonly children: ReactNode;
  readonly description: string;
  readonly symbols?: PocketSymbols;
  readonly title: string;
}

export const PocketNotice = ({
  children,
  description,
  symbols = ['?', '?', '?'],
  title,
}: PocketNoticeProps) => (
  <NoticePage>
    <EmptyPocketArt symbols={symbols} />
    <PageTitle>{title}</PageTitle>
    <NoticeDescription>{description}</NoticeDescription>
    {children}
  </NoticePage>
);
