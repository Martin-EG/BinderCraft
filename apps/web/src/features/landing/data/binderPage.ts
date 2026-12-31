interface PocketArea {
  readonly key: string;
  readonly x: number;
  readonly y: number;
}

const COLUMNS = [0, 1, 2];
const ROWS = [0, 1, 2];
const GAP = 5;
const MARGIN = 6;

export const POCKET = { height: 88, width: 63 } as const;
export const PAGE = { height: 286, width: 211 } as const;
// Half of an open binder: a page and the space beside the rings.
export const HALF_WIDTH = 214;

export const pocketAreas: readonly PocketArea[] = ROWS.flatMap((row) =>
  COLUMNS.map((column) => ({
    key: `${row}-${column}`,
    x: MARGIN + column * (POCKET.width + GAP),
    y: MARGIN + row * (POCKET.height + GAP),
  })),
);
