import { computeInnerMindAppliedGap, innerMindGapPercent } from './egoOkInnerMind';

describe('inner mind applied gap %', () => {
  it('weights 1-point gap higher when both scores are low', () => {
    const high = computeInnerMindAppliedGap(40, 41, 1);
    const low = computeInnerMindAppliedGap(11, 12, 1);
    expect(low.appliedPct).toBeGreaterThan(high.appliedPct);
    expect(high.appliedPct).toBe(2);
    expect(low.appliedPct).toBe(13);
  });

  it('matches innerMindGapPercent wrapper', () => {
    expect(innerMindGapPercent(25, 30, 5)).toBe(computeInnerMindAppliedGap(25, 30, 5).appliedPct);
  });

  it('returns zero when aligned', () => {
    expect(computeInnerMindAppliedGap(30, 30).appliedPct).toBe(0);
  });
});