export type Seal = (bytes: Uint8Array) => Promise<Uint8Array>;
export type Open = (bytes: Uint8Array) => Promise<Uint8Array>;
