import { act, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { renderFeatureHook } from '@features/common/testing/renderFeature';

import { designRepository } from '../data/designRepository';
import { createEditedLayer } from '../testing/createEditedLayer';
import { createPrintDesign } from '../testing/createPrintDesign';
import { testDesign } from '../testing/designFixture';
import { useDesignSaving } from './useDesignSaving';

const createInput = () => ({
  binderId: 'binder',
  designId: testDesign.id,
  faceId: testDesign.faceId,
  initial: null,
  layers: [createEditedLayer()],
  layout: testDesign,
  plan: createPrintDesign().plan,
});

const setup = (overrides = {}) => {
  const input = { ...createInput(), ...overrides };
  return renderFeatureHook(() => useDesignSaving(input));
};

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe('useDesignSaving', () => {
  it('saves and then removes a design', async () => {
    const { result } = setup();
    expect(result.current).toMatchObject({ canSave: true, isSaved: false });

    act(() => result.current.save());
    await waitFor(() => expect(result.current.isSaved).toBe(true));
    expect(result.current.isChanged).toBe(false);

    await act(() => result.current.remove());
    expect(await designRepository.list('binder')).toEqual([]);
  });

  it('separates conflicts from other failures', async () => {
    await designRepository.save({ ...testDesign, revision: 0 });
    const conflict = setup();
    act(() => conflict.result.current.save());
    await waitFor(() => expect(conflict.result.current.hasConflict).toBe(true));

    vi.spyOn(designRepository, 'save').mockRejectedValue(new Error('Offline'));
    const offline = setup();
    act(() => offline.result.current.save());
    await waitFor(() => expect(offline.result.current.saveError).not.toBeNull());
    expect(offline.result.current).toMatchObject({ canSave: true, hasConflict: false });
  });

  it('requires a layer and a pocket', () => {
    expect(setup({ layers: [] }).result.current.canSave).toBe(false);
    expect(setup({ plan: null }).result.current.canSave).toBe(false);
  });
});
