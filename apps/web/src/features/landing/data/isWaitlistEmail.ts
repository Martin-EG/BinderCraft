const MAX_LENGTH = 254;
// A spreadsheet runs text that starts like a formula, and mail programs split lists here.
const UNSAFE_TEXT = /^[=+-]|[[\]\\(),:;<>"]/;

export const isWaitlistEmail = (value: string): boolean => {
  const email = value.trim();
  return (
    email.length <= MAX_LENGTH &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) &&
    !UNSAFE_TEXT.test(email)
  );
};
