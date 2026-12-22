import type { RenderedLayer } from '../types/layer';
import { getTextFont } from './textStyle';

export const loadTextFonts = async (layers: readonly RenderedLayer[]): Promise<void> => {
  await Promise.all(
    layers.map((layer) =>
      layer.kind === 'text'
        ? document.fonts.load(getTextFont(layer), layer.content)
        : undefined,
    ),
  );
};
