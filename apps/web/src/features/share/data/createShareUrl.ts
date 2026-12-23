// The part after "#" never reaches servers, so tokens stay out of access logs.
export const createShareUrl = (token: string, origin: string): string =>
  `${origin}/share#${token}`;
