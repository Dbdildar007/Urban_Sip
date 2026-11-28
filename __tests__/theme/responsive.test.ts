import {computeResponsiveMetrics} from '../../src/theme/responsive';

describe('computeResponsiveMetrics', () => {
  it('classifies a compact phone', () => {
    const m = computeResponsiveMetrics(320, 568);
    expect(m.isSmallPhone).toBe(true);
    expect(m.isTablet).toBe(false);
    expect(m.horizontalMargin).toBe(14);
  });

  it('classifies a regular phone and keeps full width', () => {
    const m = computeResponsiveMetrics(390, 844);
    expect(m.isSmallPhone).toBe(false);
    expect(m.maxContentWidth).toBe(390);
    expect(m.horizontalMargin).toBe(16);
    expect(m.isLandscape).toBe(false);
  });

  it('caps content width on tablets and foldables', () => {
    const m = computeResponsiveMetrics(820, 1180);
    expect(m.isTablet).toBe(true);
    expect(m.maxContentWidth).toBe(540);
    expect(m.horizontalMargin).toBe(24);
  });

  it('detects landscape orientation', () => {
    expect(computeResponsiveMetrics(844, 390).isLandscape).toBe(true);
  });

  it('clamps degenerate window sizes', () => {
    const m = computeResponsiveMetrics(0, 0);
    expect(m.width).toBe(320);
    expect(m.height).toBe(480);
  });

  it('moderateScale grows slower than scale', () => {
    const m = computeResponsiveMetrics(480, 900);
    expect(m.moderateScale(20)).toBeLessThanOrEqual(m.scale(20));
    expect(m.moderateScale(20)).toBeGreaterThanOrEqual(20);
    expect(m.verticalScale(100)).toBeGreaterThan(0);
  });
});
