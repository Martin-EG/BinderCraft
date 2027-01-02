export type Run = (
  command: string,
  args: readonly string[],
  input?: Uint8Array,
) => Promise<Buffer>;
