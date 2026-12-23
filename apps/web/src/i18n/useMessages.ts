import { use } from 'react';

import { LocaleContext } from './localeContext';
import { messagesByLocale } from './messages';
import type { Messages } from './types/messages';

export const useMessages = (): Messages => messagesByLocale[use(LocaleContext).locale];
