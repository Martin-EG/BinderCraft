export interface History<Value> {
  readonly future: readonly Value[];
  readonly group?: string | undefined;
  readonly past: readonly Value[];
  readonly present: Value;
}

export type HistoryAction<Value> =
  | {
      readonly type: 'commit';
      readonly group?: string | undefined;
      readonly value: Value;
    }
  | { readonly type: 'redo' }
  | { readonly type: 'undo' };
