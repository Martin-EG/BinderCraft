interface ViewInput {
  readonly aspect: number;
  readonly fieldOfView: number;
  readonly height: number;
  readonly width: number;
}

const BREATHING_ROOM = 1.2;

export const getViewDistance = ({
  aspect,
  fieldOfView,
  height,
  width,
}: ViewInput): number => {
  const visibleHeight = Math.max(height, width / aspect);
  const halfAngle = (fieldOfView * Math.PI) / 360;
  return (visibleHeight / 2 / Math.tan(halfAngle)) * BREATHING_ROOM;
};
