import type { StudioEdit, StudioState } from '../types/studio';
import { hasSamePositions } from './hasSamePositions';
import { layerReducer } from './layerReducer';
import { togglePosition } from './togglePosition';

export const applyStudioEdit = (state: StudioState, edit: StudioEdit): StudioState => {
  switch (edit.type) {
    case 'gapMode':
      return edit.gapMode === state.gapMode ? state : { ...state, gapMode: edit.gapMode };
    case 'region':
      return hasSamePositions(state.region, edit.region)
        ? state
        : { ...state, region: edit.region };
    case 'togglePocket':
      return { ...state, region: togglePosition(state.region, edit.position) };
    default: {
      const stack = layerReducer(state, edit);
      return stack === state ? state : { ...state, ...stack };
    }
  }
};
