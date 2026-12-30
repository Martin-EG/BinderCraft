// The host has to set these headers itself, or a visitor could choose the address.
export const getVisitorAddress = (headers: Headers): string | null => {
  const address =
    headers.get('x-real-ip') ?? headers.get('x-forwarded-for')?.split(',')[0];
  return address?.trim() || null;
};
