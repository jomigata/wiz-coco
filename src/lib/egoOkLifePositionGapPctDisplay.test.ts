import {
  formatLifePositionAxisGapPctExplain,
  formatLifePositionAxisGapPctParen,
  formatLifePositionAxisGapPctVisual,
  lifePositionAxisIntensityFillRatio,
  lifePositionBarSegmentFillFromGapPct,
  lifePositionGapPctForShapeFill,
  lifePositionRadialFillOuterRadius,
} from './egoOkLifePositionAnalysis';

describe('life position gap % display rules', () => {
  it('visual label uses 0~1% when gap is zero', () => {
    expect(formatLifePositionAxisGapPctVisual(0, 0)).toBe('0~1%');
    expect(formatLifePositionAxisGapPctParen(0)).toBe('(0~1 %)');
  });

  it('explain copy uses 0% when gap is zero', () => {
    expect(formatLifePositionAxisGapPctExplain(0, 0)).toBe('0%');
  });

  it('shape fill uses 1% strength when gap is zero', () => {
    expect(lifePositionGapPctForShapeFill(0)).toBe(1);
    const zeroFill = lifePositionRadialFillOuterRadius(0, 0, 1);
    const oneFill = lifePositionRadialFillOuterRadius(1, 0, 1);
    expect(zeroFill).toBe(oneFill);
    expect(lifePositionAxisIntensityFillRatio(0)).toBe(lifePositionAxisIntensityFillRatio(1));
    expect(lifePositionBarSegmentFillFromGapPct(1, 0)).toBe(
      lifePositionBarSegmentFillFromGapPct(1, 1),
    );
  });

  it('non-zero gaps match numeric display', () => {
    expect(formatLifePositionAxisGapPctVisual(3, 37)).toBe('37%');
    expect(formatLifePositionAxisGapPctExplain(3, 37)).toBe('37%');
  });
});