import {
  formatLifePositionAxisGapPctExplain,
  formatLifePositionAxisGapPctParen,
  formatLifePositionAxisGapPctVisual,
  LIFE_POSITION_GAP_PCT_DENOMINATOR,
  lifePositionAxisGapPercent,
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

  it('axis gap % uses 40-point denominator (NP−CP, FC−AC)', () => {
    expect(LIFE_POSITION_GAP_PCT_DENOMINATOR).toBe(40);
    expect(lifePositionAxisGapPercent(18, 10)).toEqual({ signedGap: 8, gapPct: 20 });
    expect(lifePositionAxisGapPercent(10, 18)).toEqual({ signedGap: -8, gapPct: 20 });
    expect(lifePositionAxisGapPercent(30, 10)).toEqual({ signedGap: 20, gapPct: 50 });
    expect(lifePositionAxisGapPercent(25, 25)).toEqual({ signedGap: 0, gapPct: 0 });
  });
});