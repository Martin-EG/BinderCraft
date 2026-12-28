// The center is a fraction of the page.
export interface StageView {
  readonly center: { readonly x: number; readonly y: number };
  readonly zoom: number;
}

export type StageStep = -1 | 1;
