import { colors, fonts } from './index';

export const stackHeader = {
  headerShown: true,
  headerStyle: { backgroundColor: colors.ivory },
  headerTintColor: colors.maroon,
  headerTitleStyle: { fontFamily: fonts.heading, color: colors.text },
  headerShadowVisible: false,
} as const;
