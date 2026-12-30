import type { DefaultTheme } from 'styled-components';
import styled from 'styled-components';

type SceneryTone = keyof DefaultTheme['colors']['scenery'];

interface SceneryProps {
  readonly $tone: SceneryTone;
}

export const SceneryStop = styled.stop<SceneryProps>`
  stop-color: ${({ $tone, theme }) => theme.colors.scenery[$tone]};
`;

export const SceneryShape = styled.path<SceneryProps>`
  fill: ${({ $tone, theme }) => theme.colors.scenery[$tone]};
`;

export const SceneryLight = styled.g`
  fill: ${({ theme }) => theme.colors.scenery.sun};
`;

export const Birds = styled.path`
  fill: none;
  stroke: ${({ theme }) => theme.colors.scenery.ground};
  stroke-linecap: round;
  stroke-width: 1.4;
`;
