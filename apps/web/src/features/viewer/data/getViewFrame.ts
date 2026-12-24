interface ViewInput {
  readonly aspect: number;
  readonly depth: number;
  readonly fieldOfView: number;
  readonly height: number;
  readonly tilt: number;
  readonly width: number;
}

export interface ViewFrame {
  readonly distance: number;
  readonly lift: number;
}

const BREATHING_ROOM = 1.2;
const TURN_ROOM = 1.04;

// A page rises by the depth as it turns. Aiming above the center makes room for it,
// so the camera does not have to move as far away.
export const getViewFrame = ({
  aspect,
  depth,
  fieldOfView,
  height,
  tilt,
  width,
}: ViewInput): ViewFrame => {
  const slope = Math.tan((fieldOfView * Math.PI) / 360);
  const flatDistance = (Math.max(height, width / aspect) / 2 / slope) * BREATHING_ROOM;

  const across = Math.cos(tilt);
  const toward = Math.sin(tilt);
  const steepness = TURN_ROOM / slope;
  const bottom = (height / 2) * (across * steepness + toward);
  const raisedTop =
    (height / 2) * (across * steepness - toward) + depth * (toward * steepness + across);
  const topStep = across * steepness - toward;
  const bottomStep = across * steepness + toward;

  const turnDistance =
    (raisedTop * bottomStep + bottom * topStep) / (topStep + bottomStep);
  const distance = Math.max(flatDistance, turnDistance);
  return { distance, lift: Math.max(0, (raisedTop - distance) / topStep) };
};
