import type { Binder } from '@bindercraft/domain';

interface PendingSave {
  readonly binder: Binder | null;
  readonly revision: Promise<number | null>;
}

let pendingSave: PendingSave = { binder: null, revision: Promise.resolve(null) };

export const getPendingSave = (): PendingSave => pendingSave;

export const trackSave = (binder: Binder, saving: Promise<Binder>): Promise<Binder> => {
  pendingSave = {
    binder,
    revision: saving.then(
      ({ revision }) => revision,
      () => null,
    ),
  };
  return saving;
};

export const readAfterSave = async <Result>(
  read: () => Promise<Result>,
): Promise<Result> => {
  await pendingSave.revision;
  return read();
};
