import {
  LIFE_POSITION_GAP_PERCENT_DENOMINATOR,
  lifePositionAxisGapLabelPlacement,
  lifePositionAxisGapLabelPlacementFromGaps,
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
  it('places axis % labels by u/i gap signs', () => {
    expect(lifePositionAxisGapLabelPlacementFromGaps(3, 2)).toEqual({
      ySide: 'left',
      xSide: 'bottom',
      yAlongNorth: true,
      xAlongEast: true,
    });
    expect(lifePositionAxisGapLabelPlacementFromGaps(-1, -4)).toEqual({
      ySide: 'right',
      xSide: 'top',
      yAlongNorth: false,
      xAlongEast: false,
    });
    expect(lifePositionAxisGapLabelPlacementFromGaps(5, -2)).toEqual({
      ySide: 'right',
      xSide: 'bottom',
      yAlongNorth: true,
      xAlongEast: false,
    });
    expect(lifePositionAxisGapLabelPlacementFromGaps(-3, 1)).toEqual({
      ySide: 'left',
      xSide: 'top',
      yAlongNorth: false,
      xAlongEast: true,
    });
  });

  it('matches quadrant ids', () => {
    expect(lifePositionAxisGapLabelPlacement('tl')).toMatchObject({
      ySide: 'right',
      xSide: 'bottom',
    });
    expect(lifePositionAxisGapLabelPlacement('br')).toMatchObject({
      ySide: 'left',
      xSide: 'top',
    });
  });
});