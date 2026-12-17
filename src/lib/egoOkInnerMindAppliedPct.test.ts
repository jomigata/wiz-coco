import {
  buildInnerMindGapRankTiers,
  formatInnerMindGapRankChain,
  computeInnerMindAppliedGap,
  innerMindGapPercent,
  type InnerMindAnalysisRow,
} from './egoOkInnerMind';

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

describe('inner mind gap rank chain', () => {
  const base = (egoId: InnerMindAnalysisRow['egoId'], gapPct: number): InnerMindAnalysisRow =>
    ({
      egoId,
      egoShort: egoId,
      gapPct,
    }) as InnerMindAnalysisRow;

  it('orders by applied pct and ties with equals', () => {
    const rows = [base('CP', 4), base('NP', 13), base('FC', 4), base('AC', 18)];
    expect(formatInnerMindGapRankChain(rows)).toBe('AC > NP > CP = FC');
  });
});