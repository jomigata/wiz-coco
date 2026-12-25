import {
  LIFE_POSITION_GAP_PERCENT_DENOMINATOR,
  lifePositionAxisGapLabelPlacement,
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
});

describe('lifePositionAxisGapLabelPlacement', () => {
  it('places axis % labels by active quadrant', () => {
    expect(lifePositionAxisGapLabelPlacement('tr')).toMatchObject({
      ySide: 'left',
      xSide: 'bottom',
    });
    expect(lifePositionAxisGapLabelPlacement('tl')).toMatchObject({
      ySide: 'left',
      xSide: 'top',
    });
    expect(lifePositionAxisGapLabelPlacement('bl')).toMatchObject({
      ySide: 'right',
      xSide: 'top',
    });
    expect(lifePositionAxisGapLabelPlacement('br')).toMatchObject({
      ySide: 'right',
      xSide: 'bottom',
    });
  });
});