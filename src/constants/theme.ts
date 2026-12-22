import type { TextStyle } from 'react-native';

export const COLORS = {
  background: '#F7F3EC',
  surface: '#FFFFFF',
  surfaceMuted: '#EFEAE0',
  surfacePressed: '#E6DFD2',
  border: '#E4DCD0',
  textPrimary: '#1D2421',
  textSecondary: '#58625D',
  textMuted: '#737D78',
  accent: '#1D5B53',
  accentPressed: '#15443E',
  accentTint: '#E6F0EE',
  onAccent: '#FFFFFF',
  quoteMark: '#D8CFC0',
  success: '#1D6B4F',
  successTint: '#E6F3EE',
  favorite: '#A65D14',
  favoriteTint: '#FDF1E1',
  favoriteBorder: '#E9C99B',
  error: '#B23A2E',
  errorTint: '#F9ECEA',
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 40,
} as const;

export const RADII = {
  sm: 8,
  md: 14,
  lg: 20,
  pill: 999,
} as const;

export const LAYOUT = {
  maxContentWidth: 560,
  minTouchTarget: 52,
  cardMinHeight: 260,
} as const;

export const TYPOGRAPHY: Record<
  'title' | 'subtitle' | 'quote' | 'quoteCompact' | 'author' | 'badge' | 'button' | 'caption',
  TextStyle
> = {
  title: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
    letterSpacing: 0.2,
  },
  quote: {
    fontSize: 22,
    lineHeight: 33,
    fontWeight: '500',
    letterSpacing: -0.2,
  },
  quoteCompact: {
    fontSize: 18,
    lineHeight: 28,
    fontWeight: '500',
    letterSpacing: -0.1,
  },
  author: {
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '600',
    letterSpacing: 0.1,
  },
  badge: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '700',
    letterSpacing: 1.0,
    textTransform: 'uppercase',
  },
  button: {
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  caption: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
  },
};

export const LONG_QUOTE_THRESHOLD = 170;
