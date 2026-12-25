import { beforeEach, describe, expect, it } from 'vitest';

import { getPlacement } from '@bindercraft/domain';
import { buildBinder } from '@bindercraft/domain/testing';

import { useWorkspaceStore } from './workspaceStore';

const getState = () => useWorkspaceStore.getState();
const getPresent = () => {
  const { session } = getState();
  if (!session) throw new Error('Expected an open session');
  return session.history.present;
};
const pocketA = { faceId: 'leaf-0-front', position: { row: 0, column: 0 } };
const pocketB = { faceId: 'leaf-0-front', position: { row: 0, column: 1 } };

beforeEach(() => {
  getState().close();
  getState().open(buildBinder([{ front: [[0, 0, 'a']] }, {}]));
});

describe('workspaceStore', () => {
  it('moves a selected card and supports undo and redo', () => {
    getState().activatePocket(pocketA);
    getState().activatePocket(pocketB);
    expect(getPlacement(getPresent(), pocketB)?.cardId).toBe('a');
    expect(getState().selection).toBeNull();

    getState().undo();
    expect(getPlacement(getPresent(), pocketA)?.cardId).toBe('a');

    getState().redo();
    expect(getPlacement(getPresent(), pocketB)?.cardId).toBe('a');
  });

  it('changes an occupied pocket only after confirmation', () => {
    getState().select({ kind: 'card', cardId: 'b' });
    getState().activatePocket(pocketA);
    expect(getPlacement(getPresent(), pocketA)?.cardId).toBe('a');

    getState().cancelConflict();
    expect(getState().conflict).toBeNull();

    getState().activatePocket(pocketA);
    getState().confirmConflict();
    expect(getPlacement(getPresent(), pocketA)?.cardId).toBe('b');
  });

  it('clears a repeated selection', () => {
    getState().activatePocket(pocketA);
    getState().activatePocket(pocketA);

    expect(getState().selection).toBeNull();
  });

  it('keeps the spread inside the binder', () => {
    getState().goToSpread(99);
    expect(getState().spreadIndex).toBe(2);

    getState().execute({ type: 'removeLeaf', leafId: 'leaf-1', discardContent: false });
    expect(getState().spreadIndex).toBe(1);

    getState().goToSpread(-1);
    expect(getState().spreadIndex).toBe(0);
  });

  it('turns pages but never edits a read-only binder', () => {
    const { goToSpread, open } = getState();
    const binder = getPresent();
    open(binder, { isReadOnly: true });
    getState().select({ kind: 'card', cardId: 'b' });
    getState().activatePocket(pocketA);
    getState().execute({ type: 'removeLeaf', leafId: 'leaf-0', discardContent: true });
    goToSpread(1);

    expect(getPresent()).toBe(binder);
    expect(getState()).toMatchObject({ conflict: null, spreadIndex: 1 });

    open(binder);
    expect(getState().isReadOnly).toBe(false);
  });

  it('selects only filled pockets of a read-only binder', () => {
    const binder = getPresent();
    getState().open(binder, { isReadOnly: true });
    getState().activatePocket(pocketA);
    expect(getState().selection).toEqual({ kind: 'pocket', address: pocketA });

    getState().activatePocket(pocketB);
    expect(getState().selection).toBeNull();
    expect(getPresent()).toBe(binder);
  });

  it('keeps the front and back of a leaf apart when it turns single pages', () => {
    getState().goToPage(1);
    expect(getState()).toMatchObject({ side: 'left', spreadIndex: 1 });
    getState().goToPage(2);
    expect(getState()).toMatchObject({ side: 'right', spreadIndex: 1 });
    getState().goToPage(99);
    expect(getState()).toMatchObject({ side: 'left', spreadIndex: 2 });
  });

  it('enters a spread by its nearest page', () => {
    getState().goToSpread(1);
    expect(getState().side).toBe('left');
    getState().goToPage(3);
    getState().goToSpread(1);
    expect(getState().side).toBe('right');
  });

  it('opens the picker for an empty pocket and closes it for another task', () => {
    getState().activatePocket(pocketB);
    expect(getState()).toMatchObject({ isPickerOpen: true, pickerAddress: pocketB });

    getState().select(null);
    expect(getState().isPickerOpen).toBe(true);
    getState().activatePocket(pocketA);
    expect(getState()).toMatchObject({
      isPickerOpen: false,
      pickerAddress: null,
      selection: { kind: 'pocket', address: pocketA },
    });

    getState().openPicker(null);
    expect(getState()).toMatchObject({ isPickerOpen: true, selection: null });
    getState().closePicker();
    expect(getState().isPickerOpen).toBe(false);
  });

  it('stops replacing when another pocket is chosen or the picker closes', () => {
    getState().openPicker(pocketA, { isReplacing: true });
    expect(getState()).toMatchObject({ isReplacing: true, pickerAddress: pocketA });
    getState().activatePocket(pocketB);
    expect(getState()).toMatchObject({ isReplacing: false, pickerAddress: pocketB });

    getState().openPicker(pocketA, { isReplacing: true });
    getState().closePicker();
    expect(getState().isReplacing).toBe(false);
  });

  it('keeps the view when the binder is loaded again', () => {
    getState().setView('spatial');
    getState().open(getPresent());
    expect(getState()).toMatchObject({ hasViewFailed: false, view: 'spatial' });

    getState().setView('flat', true);
    expect(getState().hasViewFailed).toBe(true);
    getState().close();
    expect(getState()).toMatchObject({ hasViewFailed: false, view: 'flat' });
  });

  it('ignores edits without a session', () => {
    getState().close();
    getState().activatePocket(pocketA);
    getState().confirmConflict();
    getState().goToSpread(1);
    getState().goToPage(1);
    getState().undo();

    expect(getState()).toMatchObject({ session: null, spreadIndex: 0 });
  });
});
