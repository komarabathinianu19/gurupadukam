import { Platform, type TextStyle, type ViewStyle } from 'react-native';

export const colors = {
  saffron: '#E87920',
  deepSaffron: '#B94E16',
  maroon: '#6E2035',
  ivory: '#FFF9F0',
  white: '#FFFFFF',
  gold: '#C79A3B',
  text: '#29231F',
  textSecondary: '#786D64',
  background: '#F8F3EA',
  border: '#EADFCB',
  saffronTint: '#FCEBDA',
  success: '#2E7D4F',
  danger: '#B3261E',
} as const;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28, xxxl: 40 } as const;
export const radius = { sm: 10, md: 16, lg: 22, pill: 999 } as const;

export const fonts = {
  heading: Platform.select({ ios: 'Georgia', default: 'serif' }) as string,
};

export const typography = {
  display: { fontFamily: fonts.heading, fontSize: 30, fontWeight: '700', color: colors.text } as TextStyle,
  title: { fontFamily: fonts.heading, fontSize: 22, fontWeight: '700', color: colors.text } as TextStyle,
  subtitle: { fontSize: 15, color: colors.textSecondary, lineHeight: 21 } as TextStyle,
  body: { fontSize: 15, color: colors.text, lineHeight: 22 } as TextStyle,
  caption: { fontSize: 13, color: colors.textSecondary } as TextStyle,
  label: { fontSize: 15, fontWeight: '600' } as TextStyle,
};

export const shadow: ViewStyle = Platform.select<ViewStyle>({
  ios: { shadowColor: '#5A3A1A', shadowOpacity: 0.12, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } },
  default: { elevation: 3 },
}) as ViewStyle;

export const MIN_TOUCH = 48;
