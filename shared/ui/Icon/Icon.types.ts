export type IconName =
  | 'chevronDown'
  | 'chevronLeft'
  | 'chevronRight'
  | 'chevronUp'
  | 'close'
  | 'eye'
  | 'eyeOff'
  | 'filter'
  | 'image'
  | 'lock'
  | 'minus'
  | 'more'
  | 'pencil'
  | 'plus'
  | 'rotate'
  | 'text'
  | 'unlock'
  | 'upload';
export type IconSize = 'regular' | 'large';

export interface IconProps {
  readonly name: IconName;
  readonly size?: IconSize;
}
