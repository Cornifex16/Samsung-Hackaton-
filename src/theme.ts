import type { TextStyle, ViewStyle } from 'react-native';

export const colors = {
  bg: '#F6F2E9',
  bgAlt: '#EFE9DC',
  bgDeep: '#E8E1D2',
  surface: '#FFFDF8',
  surfaceAlt: '#FBF8F1',
  ink: '#13251F',
  inkSoft: '#3E5149',
  muted: '#6B786F',
  line: '#DED7C8',
  lineStrong: '#C8BFAD',
  green: '#0F4C3A',
  greenDark: '#0A3629',
  greenSoft: '#E2EFE8',
  lime: '#D9F27A',
  limeBright: '#E7FB9A',
  limeSoft: '#EFF8CF',
  coral: '#FF7D5C',
  coralDark: '#A83A22',
  coralSoft: '#FFE6DD',
  coralTint: '#FFF1EB',
  sky: '#B9D9F7',
  skyDark: '#24527A',
  skySoft: '#E8F2FC',
  amber: '#B56A0B',
  amberSoft: '#FBEFD8',
  white: '#FFFFFF',
  danger: '#B42318',
  dangerSoft: '#FCE8E4',
  success: '#176B43',
  successSoft: '#E1F2E8',
  overlay: 'rgba(19, 37, 31, 0.45)',
};

export const fonts = {
  display: 'Fraunces_700Bold',
  displaySemi: 'Fraunces_600SemiBold',
  displayItalic: 'Fraunces_700Bold_Italic',
  body: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extrabold: 'PlusJakartaSans_800ExtraBold',
};

export const radii = {
  xs: 8,
  sm: 12,
  md: 18,
  lg: 26,
  xl: 34,
  pill: 999,
};

export const cardShadow: ViewStyle = {
  shadowColor: '#13251F',
  shadowOffset: { width: 0, height: 10 },
  shadowOpacity: 0.07,
  shadowRadius: 24,
  elevation: 3,
};

export const softShadow: ViewStyle = {
  shadowColor: '#13251F',
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.06,
  shadowRadius: 12,
  elevation: 2,
};

export const fontStyles: Record<string, TextStyle> = {
  display: { fontFamily: fonts.display, letterSpacing: -0.6 },
  h1: { fontFamily: fonts.display, fontSize: 56, lineHeight: 60, letterSpacing: -1.5, color: colors.ink },
  h2: { fontFamily: fonts.display, fontSize: 38, lineHeight: 43, letterSpacing: -0.9, color: colors.ink },
  h3: { fontFamily: fonts.displaySemi, fontSize: 25, lineHeight: 31, letterSpacing: -0.35, color: colors.ink },
  h4: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 24, letterSpacing: -0.15, color: colors.ink },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 24, color: colors.inkSoft },
  bodyStrong: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 23, color: colors.ink },
  small: { fontFamily: fonts.body, fontSize: 13, lineHeight: 20, color: colors.inkSoft },
  smallStrong: { fontFamily: fonts.semibold, fontSize: 13, lineHeight: 20, color: colors.ink },
  tiny: { fontFamily: fonts.semibold, fontSize: 11, lineHeight: 16, letterSpacing: 0.6, color: colors.muted },
  label: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 18, color: colors.ink },
  button: { fontFamily: fonts.bold, fontSize: 14, lineHeight: 20, letterSpacing: -0.1 },
};

export const layout = {
  maxWidth: 1220,
  headerHeight: 70,
};
