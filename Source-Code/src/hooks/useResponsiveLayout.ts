import { useWindowDimensions } from 'react-native';

export function useResponsiveLayout() {
  const { width, height } = useWindowDimensions();
  const isTabletOrWeb = width >= 680;
  const isDesktop = width >= 1024;
  const contentMaxWidth = isDesktop ? 980 : isTabletOrWeb ? 740 : width;
  const gridColumns = isTabletOrWeb ? 2 : 1;

  return {
    width,
    height,
    isTabletOrWeb,
    isDesktop,
    contentMaxWidth,
    gridColumns,
  };
}
