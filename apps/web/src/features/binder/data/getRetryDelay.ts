const FIRST_DELAY = 2000;
const MAX_RETRIES = 5;

export const getRetryDelay = (retries: number): number | null =>
  retries < MAX_RETRIES ? FIRST_DELAY * 2 ** retries : null;
