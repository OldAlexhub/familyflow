export const colors = {
  background: '#F8F4ED',
  surface: '#FFFFFF',
  surfaceWarm: '#FFF9F0',
  ink: '#1F2933',
  muted: '#64748B',
  subtle: '#E7DED2',
  border: '#E8DFD2',
  primary: '#2F6B63',
  primaryDark: '#1F4E49',
  primarySoft: '#DDEEE9',
  coral: '#D96C5F',
  coralSoft: '#FCE6E1',
  gold: '#C99225',
  goldSoft: '#FFF1C8',
  blue: '#476A9F',
  blueSoft: '#E3ECFA',
  green: '#3A7D56',
  greenSoft: '#E1F1E7',
  purple: '#7356A5',
  purpleSoft: '#ECE5F7',
  red: '#B9423A',
  redSoft: '#F8D9D5',
  shadow: '#19212A',
};

export const childColors = [
  '#2F6B63',
  '#D96C5F',
  '#476A9F',
  '#C99225',
  '#7356A5',
  '#3A7D56',
  '#A65F2B',
  '#557C83',
];

export const categoryColors = {
  Reading: '#476A9F',
  Math: '#7356A5',
  Faith: '#2F6B63',
  Chores: '#A65F2B',
  Outdoor: '#3A7D56',
  Sports: '#C99225',
  Music: '#6E5AA8',
  Art: '#D96C5F',
  Language: '#557C83',
  Writing: '#8B5C7E',
  'Screen Time': '#64748B',
  'Quiet Time': '#2F6B63',
  'Family Time': '#B86543',
  Custom: '#64748B',
};

export const spacing = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 22,
  xl: 30,
};

export const shadows = {
  card: {
    shadowColor: colors.shadow,
    shadowOpacity: 0.08,
    shadowRadius: 14,
    shadowOffset: {width: 0, height: 7},
    elevation: 3,
  },
  button: {
    shadowColor: colors.shadow,
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: {width: 0, height: 5},
    elevation: 4,
  },
};

export const typography = {
  title: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '800',
    color: colors.ink,
  },
  h2: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '800',
    color: colors.ink,
  },
  h3: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '700',
    color: colors.ink,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.ink,
  },
  small: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.muted,
  },
};
