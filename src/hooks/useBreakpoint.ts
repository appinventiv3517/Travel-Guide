import { useWindowDimensions } from 'react-native';

export function useBreakpoint() {
  const { width, height } = useWindowDimensions();
  return {
    width,
    height,
    isPhone: width < 640,
    isTablet: width >= 640 && width < 1000,
    isDesktop: width >= 1000,
    gutter: width < 640 ? 20 : width < 1000 ? 36 : 56,
  };
}
