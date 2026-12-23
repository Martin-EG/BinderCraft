export const LOCALE_COOKIE = 'locale';

const YEAR_IN_SECONDS = 31_536_000;

export const createLocaleCookie = (locale: string): string =>
  `${LOCALE_COOKIE}=${locale}; Path=/; Max-Age=${YEAR_IN_SECONDS}; SameSite=Lax`;
