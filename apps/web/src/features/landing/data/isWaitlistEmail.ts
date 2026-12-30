const MAX_LENGTH = 254;

export const isWaitlistEmail = (value: string): boolean => {
  const email = value.trim();
  return email.length <= MAX_LENGTH && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};
