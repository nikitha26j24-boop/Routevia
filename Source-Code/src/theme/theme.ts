export const COLORS = {
  background: '#FAF6F0',
  surface: '#FFFFFF',
  surfaceWarm: '#F3ECE1',
  surfaceTint: '#F8F1E7',
  primary: '#8B3A3A',
  primaryDark: '#6B2929',
  primarySoft: '#F5E7E5',
  secondary: '#C59B27',
  secondarySoft: '#FBF3DC',
  secondaryDark: '#9A7616',
  text: '#2C2C2C',
  textMuted: '#6A5F55',
  textLight: '#8E8276',
  border: '#E5DCCB',
  borderStrong: '#D3C5AE',
  success: '#2E6F40',
  successSoft: '#E5F2E9',
  maritime: '#1F5C70',
  maritimeSoft: '#E3EFF3',
  land: '#7A4924',
  landSoft: '#F4E9DF',
  danger: '#B33A3A',
  dangerSoft: '#FCEAEA',
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
} as const;

export const RADII = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
} as const;

export const SHADOWS = {
  card: {
    shadowColor: '#2C2C2C',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  subtle: {
    shadowColor: '#2C2C2C',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
} as const;
