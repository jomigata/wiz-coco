import { okShadowScore } from '@/lib/egoOkClientBooklet/okShadow';

describe('ok shadow score', () => {
  it('stretches the gap between egogram and ok-gram about threefold', () => {
    expect(okShadowScore(38, 35)).toBe(29);
    expect(okShadowScore(18, 14)).toBe(6);
    expect(okShadowScore(16, 40)).toBe(88);
    expect(okShadowScore(36, 12)).toBe(-36);
    expect(okShadowScore(24, 24)).toBe(24);
  });
});
