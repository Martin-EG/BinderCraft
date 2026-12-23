export const formatInvitationCode = (code: string): string =>
  code.match(/.{1,4}/g)?.join('-') ?? code;
