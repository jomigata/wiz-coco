import {
  formatLifePositionOkgramSummaryGapPctVisual,
  LIFE_POSITION_GAP_PERCENT_DENOMINATOR,
  lifePositionAxisGapPercent,
} from './egoOkLifePositionAnalysis';

describe('lifePositionAxisGapPercent (40pt basis)', () => {
  it('uses 40 as denominator', () => {
    expect(LIFE_POSITION_GAP_PERCENT_DENOMINATOR).toBe(40);
    const { signedGap, gapPct } = lifePositionAxisGapPercent(30, 20);
    expect(signedGap).toBe(10);
    expect(gapPct).toBe(25);
  });

  it('returns zero when poles tie', () => {
    expect(lifePositionAxisGapPercent(25, 25).gapPct).toBe(0);
  });

  it('caps at 100%', () => {
    expect(lifePositionAxisGapPercent(50, 5).gapPct).toBe(100);
  });

  it('okgram summary shows 0~5% when signed gap is zero', () => {
    expect(formatLifePositionOkgramSummaryGapPctVisual(0, 0)).toBe('0~5%');
    expect(formatLifePositionOkgramSummaryGapPctVisual(8, 20)).toBe('20%');
  });
});