import { useWindowDimensions } from 'react-native';

export interface Responsive {
  width: number;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  isCompact: boolean;
  gutter: number;
}

export function useResponsive(): Responsive {
  const { width } = useWindowDimensions();
  const isMobile = width < 720;
  const isTablet = width >= 720 && width < 1080;
  const isDesktop = width >= 1080;
  const isCompact = width < 430;
  const gutter = width < 430 ? 16 : isMobile ? 20 : isTablet ? 28 : 36;
  return { width, isMobile, isTablet, isDesktop, isCompact, gutter };
}
