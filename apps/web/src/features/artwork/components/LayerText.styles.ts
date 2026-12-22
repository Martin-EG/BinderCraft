import styled from 'styled-components';

import type { LayerPositionProps } from './InsertPreview.styles';
import { layerPosition } from './InsertPreview.styles';

export const TextGraphic = styled.svg.attrs<LayerPositionProps>(layerPosition)`
  position: absolute;
  overflow: visible;
  white-space: pre;
`;
