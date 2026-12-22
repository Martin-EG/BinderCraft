export type IconName = 'eye' | 'eyeOff' | 'image' | 'lock' | 'unlock' | 'upload';
export type IconSize = 'regular' | 'large';

export interface IconProps {
  readonly name: IconName;
  readonly size?: IconSize;
}
