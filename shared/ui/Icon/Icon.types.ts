export type IconName =
  | 'chevronDown'
  | 'eye'
  | 'eyeOff'
  | 'image'
  | 'lock'
  | 'pencil'
  | 'text'
  | 'unlock'
  | 'upload';
export type IconSize = 'regular' | 'large';

export interface IconProps {
  readonly name: IconName;
  readonly size?: IconSize;
}
