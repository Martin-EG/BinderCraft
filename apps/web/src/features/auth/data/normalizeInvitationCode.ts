export const normalizeInvitationCode = (code: string): string =>
  code.toUpperCase().replaceAll(/[^0-9A-Z]/g, '');
