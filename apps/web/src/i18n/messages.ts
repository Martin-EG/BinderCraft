import { en } from './en';
import { es } from './es';
import type { Locale } from './types/locale';
import type { Messages } from './types/messages';

export const messagesByLocale: Readonly<Record<Locale, Messages>> = { en, es };
