// Longer lists of card identifiers risk exceeding the address length of the catalog.
const BATCH_SIZE = 200;

export const toImageBatches = (cardIds: readonly string[]): string[][] =>
  Array.from({ length: Math.ceil(cardIds.length / BATCH_SIZE) }, (_, index) =>
    cardIds.slice(index * BATCH_SIZE, (index + 1) * BATCH_SIZE),
  );
