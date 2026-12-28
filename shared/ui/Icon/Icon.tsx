import { Svg } from './Icon.styles';
import type { IconName, IconProps } from './Icon.types';

const paths: Readonly<Record<IconName, string>> = {
  chevronDown: 'M6 9l6 6 6-6',
  chevronLeft: 'M15 6l-6 6 6 6',
  chevronRight: 'M9 6l6 6-6 6',
  chevronUp: 'M6 15l6-6 6 6',
  close: 'M6 6l12 12M18 6L6 18',
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  eyeOff:
    'M3 3l18 18M10 5.2A9 9 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3 3.700M6.5 6.600A17 17 0 0 0 2 12s3.5 7 10 7a10 10 0 0 0 5-1.400M10 10a3 3 0 0 0 4 4',
  filter: 'M4 7h16M7 12h10M10 17h4',
  image:
    'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM8 8.5h.01M3 16l5-5 4 4 3-3 6 6',
  lock: 'M6 11h12a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1ZM8 11V7a4 4 0 0 1 8 0v4',
  minus: 'M5 12h14',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  pencil: 'M4 20l1-4.500L16.500 4a2.100 2.100 0 0 1 3 3L8 18.500 4 20ZM14.500 6l3 3',
  plus: 'M12 5v14M5 12h14',
  rotate: 'M20 11a8 8 0 1 0-2.300 6.300M20 4v7h-7',
  text: 'M5 7V4h14v3M12 4v16M9 20h6',
  unlock:
    'M6 11h12a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1ZM8 11V7a4 4 0 0 1 7.5-2',
  upload: 'M12 16V4M7 9l5-5 5 5M4 20h16',
};

export const Icon = ({ name, size = 'regular' }: IconProps) => (
  <Svg $size={size} aria-hidden="true" viewBox="0 0 24 24">
    <path d={paths[name]} />
  </Svg>
);
