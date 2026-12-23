import type { PromptArea } from '../types/artPrompt';

const FRAME_SHARE = 0.042;

export const getPaintedArea = (card: PromptArea): PromptArea => {
  // Card frames have the same width on every side.
  const frame = Math.round((card.right - card.left) * FRAME_SHARE);
  return {
    pocket: card.pocket,
    left: card.left + frame,
    top: card.top + frame,
    right: card.right - frame,
    bottom: card.bottom - frame,
  };
};
