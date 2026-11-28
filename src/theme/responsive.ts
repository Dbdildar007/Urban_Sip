import {useMemo} from 'react';
import {PixelRatio, useWindowDimensions} from 'react-native';

const GUIDELINE_BASE_WIDTH = 390;
const GUIDELINE_BASE_HEIGHT = 844;

export interface ResponsiveMetrics {
  width: number;
  height: number;
  isSmallPhone: boolean;
  isTablet: boolean;
  isLandscape: boolean;
  maxContentWidth: number;
  horizontalMargin: number;
  scale: (size: number) => number;
  verticalScale: (size: number) => number;
  moderateScale: (size: number, factor?: number) => number;
}

export const computeResponsiveMetrics = (width: number, height: number): ResponsiveMetrics => {
  const safeWidth = Math.max(width, 320);
  const safeHeight = Math.max(height, 480);
  const isLandscape = safeWidth > safeHeight;
  const shortestSide = Math.min(safeWidth, safeHeight);
  const isSmallPhone = shortestSide < 365;
  const isTablet = shortestSide >= 600;
  const maxContentWidth = isTablet ? 540 : safeWidth;
  const horizontalMargin = isTablet ? 24 : isSmallPhone ? 14 : 16;

  const scale = (size: number): number =>
    PixelRatio.roundToNearestPixel(
      (Math.min(safeWidth, maxContentWidth) / GUIDELINE_BASE_WIDTH) * size,
    );

  const verticalScale = (size: number): number =>
    PixelRatio.roundToNearestPixel((safeHeight / GUIDELINE_BASE_HEIGHT) * size);

  const moderateScale = (size: number, factor = 0.45): number => {
    const scaled = scale(size);
    return PixelRatio.roundToNearestPixel(size + (scaled - size) * factor);
  };

  return {
    width: safeWidth,
    height: safeHeight,
    isSmallPhone,
    isTablet,
    isLandscape,
    maxContentWidth,
    horizontalMargin,
    scale,
    verticalScale,
    moderateScale,
  };
};

export const useResponsive = (): ResponsiveMetrics => {
  const {width, height} = useWindowDimensions();
  return useMemo(() => computeResponsiveMetrics(width, height), [width, height]);
};
