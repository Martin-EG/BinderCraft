export type IconName = 'image' | 'upload';
export type IconSize = 'regular' | 'large';

export interface IconProps {
  readonly name: IconName;
  readonly size?: IconSize;
}
