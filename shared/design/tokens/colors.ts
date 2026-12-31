import { palette } from './palette';

const binderColors = {
  page: palette.ink800,
  pocket: palette.ink700,
  pocketBorder: palette.mist400,
  pocketNumber: palette.mist200,
  sheen: palette.sheen,
  rim: palette.rim,
  ring: palette.mist200,
  gloss: palette.white,
  unlit: palette.black,
  selection: palette.marigold300,
  cardText: palette.ink900,
};

const coverColors = {
  cobalt: palette.cobalt600,
  crimson: palette.crimson600,
  forest: palette.forest500,
  gold: palette.gold400,
  graphite: palette.graphite500,
  ivory: palette.ivory200,
  onyx: palette.onyx950,
  rose: palette.rose500,
  teal: palette.teal600,
  violet: palette.violet500,
};

const coverTextColors = {
  cobalt: palette.white,
  crimson: palette.white,
  forest: palette.white,
  gold: palette.ink950,
  graphite: palette.white,
  ivory: palette.ink950,
  onyx: palette.white,
  rose: palette.white,
  teal: palette.white,
  violet: palette.white,
};

const artworkColors = {
  guide: palette.magenta400,
  handle: palette.cobalt600,
  paper: palette.white,
};

const cardColors = {
  aqua: palette.aqua200,
  coral: palette.coral200,
  lilac: palette.lilac200,
  lime: palette.lime200,
  sky: palette.sky200,
};

const brandColors = {
  surface: palette.cobalt600,
  spine: palette.cobalt700,
  text: palette.white,
  textSoft: palette.mist100,
  accent: palette.marigold300,
  accentHover: palette.marigold200,
  onAccent: palette.ink950,
};

const sceneryColors = {
  night: palette.cobalt800,
  dusk: palette.violet500,
  blush: palette.blush300,
  dawn: palette.peach200,
  sun: palette.cream100,
  farHill: palette.orchid300,
  nearHill: palette.orchid500,
  water: palette.periwinkle400,
  shore: palette.navy700,
  ground: palette.ink900,
};

export const lightColors = {
  surface: {
    canvas: palette.mist50,
    default: palette.white,
    muted: palette.mist100,
    scrim: palette.scrim,
  },
  text: {
    primary: palette.ink900,
    secondary: palette.mist600,
    onPrimary: palette.white,
    onDanger: palette.white,
  },
  border: {
    default: palette.mist200,
    control: palette.mist400,
    focus: palette.cobalt600,
  },
  interactive: {
    primary: palette.cobalt600,
    primaryHover: palette.cobalt700,
    danger: palette.crimson600,
    dangerHover: palette.crimson700,
    quietHover: palette.mist100,
  },
  status: {
    error: palette.crimson600,
    errorSurface: palette.crimson100,
    attention: palette.marigold800,
  },
  shadow: { soft: palette.shade, strong: palette.shadeStrong },
  artwork: artworkColors,
  binder: binderColors,
  cover: coverColors,
  coverText: coverTextColors,
  card: cardColors,
  brand: brandColors,
  scenery: sceneryColors,
};

export type SemanticColors = {
  readonly [Group in keyof typeof lightColors]: {
    readonly [Name in keyof (typeof lightColors)[Group]]: string;
  };
};

export const darkColors: SemanticColors = {
  surface: {
    canvas: palette.ink950,
    default: palette.ink900,
    muted: palette.ink850,
    scrim: palette.scrim,
  },
  text: {
    primary: palette.mist50,
    secondary: palette.mist200,
    onPrimary: palette.ink950,
    onDanger: palette.ink950,
  },
  border: {
    default: palette.ink700,
    control: palette.mist400,
    focus: palette.cobalt300,
  },
  interactive: {
    primary: palette.cobalt300,
    primaryHover: palette.cobalt200,
    danger: palette.crimson300,
    dangerHover: palette.crimson100,
    quietHover: palette.ink800,
  },
  status: {
    error: palette.crimson300,
    errorSurface: palette.crimson950,
    attention: palette.marigold300,
  },
  shadow: { soft: palette.shadeStrong, strong: palette.shadeStrong },
  artwork: artworkColors,
  binder: binderColors,
  cover: coverColors,
  coverText: coverTextColors,
  card: cardColors,
  brand: brandColors,
  scenery: sceneryColors,
};
