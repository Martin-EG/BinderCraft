import { useId } from 'react';

import { HALF_WIDTH, PAGE } from '../data/binderPage';
import {
  birds,
  farHills,
  farPines,
  farShore,
  HORIZON,
  nearHills,
  nearPines,
  nearShore,
  reflections,
  stars,
  SUN,
} from '../data/landscape';
import { Birds, SceneryLight, SceneryShape, SceneryStop } from './LandscapeScene.styles';

const WIDTH = 2 * HALF_WIDTH;

export const LandscapeScene = () => {
  const id = useId();
  const [glowId, skyId, waterId] = [`${id}-glow`, `${id}-sky`, `${id}-water`];
  const starElements = stars.map(([x, y, size]) => (
    <circle cx={x} cy={y} key={x} r={size} />
  ));
  const reflectionElements = reflections.map(([x, y, width]) => (
    <rect
      height={2}
      key={y}
      opacity={0.85}
      rx={1}
      width={width}
      x={x - width / 2}
      y={y}
    />
  ));

  return (
    <>
      <defs>
        <linearGradient id={skyId} x1="0" x2="0" y1="0" y2="1">
          <SceneryStop $tone="night" offset="0" />
          <SceneryStop $tone="dusk" offset="0.48" />
          <SceneryStop $tone="blush" offset="0.86" />
          <SceneryStop $tone="dawn" offset="1" />
        </linearGradient>
        <linearGradient id={waterId} x1="0" x2="0" y1="0" y2="1">
          <SceneryStop $tone="dawn" offset="0" />
          <SceneryStop $tone="water" offset="0.75" />
        </linearGradient>
        <radialGradient id={glowId}>
          <SceneryStop $tone="dawn" offset="0.3" />
          <SceneryStop $tone="dawn" offset="1" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect fill={`url(#${skyId})`} height={HORIZON} width={WIDTH} />
      <SceneryLight>
        <g opacity={0.8}>{starElements}</g>
      </SceneryLight>
      <circle cx={SUN.x} cy={SUN.y} fill={`url(#${glowId})`} r={2.4 * SUN.radius} />
      <SceneryLight>
        <circle cx={SUN.x} cy={SUN.y} r={SUN.radius} />
      </SceneryLight>
      <Birds d={birds} />
      <SceneryShape $tone="farHill" d={farHills} />
      <SceneryShape $tone="nearHill" d={nearHills} />
      <rect
        fill={`url(#${waterId})`}
        height={PAGE.height - HORIZON}
        width={WIDTH}
        y={HORIZON}
      />
      <SceneryLight>{reflectionElements}</SceneryLight>
      <SceneryShape $tone="shore" d={`${farShore}${farPines}`} />
      <SceneryShape $tone="ground" d={`${nearShore}${nearPines}`} />
    </>
  );
};
