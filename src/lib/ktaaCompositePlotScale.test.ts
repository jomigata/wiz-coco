import { ktaaCompositeScoreToPlotY } from '@/lib/ktaaCompositePlotScale';

describe('ktaaCompositeScoreToPlotY', () => {
  it('maps 23~29 raw scores into 23~29.5 plot span', () => {
    expect(ktaaCompositeScoreToPlotY(22)).toBe(22);
    expect(ktaaCompositeScoreToPlotY(23)).toBe(23);
    expect(ktaaCompositeScoreToPlotY(29)).toBe(29.5);
    expect(ktaaCompositeScoreToPlotY(30)).toBe(30);
    expect(ktaaCompositeScoreToPlotY(26)).toBeCloseTo(23 + 3 * (6.5 / 6), 5);
  });
});