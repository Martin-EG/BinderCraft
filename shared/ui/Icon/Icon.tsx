import { Svg } from './Icon.styles';
import type { IconName, IconProps } from './Icon.types';

const paths: Readonly<Record<IconName, string>> = {
  image:
    'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM8 8.5h.01M3 16l5-5 4 4 3-3 6 6',
  upload: 'M12 16V4M7 9l5-5 5 5M4 20h16',
};

export const Icon = ({ name, size = 'regular' }: IconProps) => (
  <Svg $size={size} aria-hidden="true" viewBox="0 0 24 24">
    <path d={paths[name]} />
  </Svg>
);
