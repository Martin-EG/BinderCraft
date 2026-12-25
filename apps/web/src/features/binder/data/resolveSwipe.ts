interface Swipe {
  readonly canGoBack: boolean;
  readonly canGoForward: boolean;
  readonly distance: number;
  readonly duration: number;
  readonly width: number;
}

interface SwipeResult {
  readonly offset: number;
  readonly turn: 'back' | 'forward' | null;
}

const COMMIT_FRACTION = 0.25;
const FLICK_DISTANCE_PX = 30;
const FLICK_DURATION_MS = 250;
const EDGE_RESISTANCE = 0.2;

export const resolveSwipe = ({
  canGoBack,
  canGoForward,
  distance,
  duration,
  width,
}: Swipe): SwipeResult => {
  const canTurn = distance > 0 ? canGoBack : canGoForward;
  if (!canTurn) return { offset: distance * EDGE_RESISTANCE, turn: null };

  const length = Math.abs(distance);
  const isFlick = duration < FLICK_DURATION_MS && length > FLICK_DISTANCE_PX;
  const isCommitted = isFlick || length > width * COMMIT_FRACTION;
  const turn = distance > 0 ? 'back' : 'forward';
  return { offset: distance, turn: isCommitted ? turn : null };
};
