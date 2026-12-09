import { okShadowScore } from '@/lib/egoOkClientBooklet/okShadow';

describe('ok shadow score', () => {
  it('adds twice the ok-minus-ego gap onto the ok score', () => {
    expect(okShadowScore(38, 35)).toBe(35 + (35 - 38) * 2);
    expect(okShadowScore(18, 14)).toBe(14 + (14 - 18) * 2);
    expect(okShadowScore(16, 40)).toBe(40 + (40 - 16) * 2);
    expect(okShadowScore(36, 12)).toBe(12 + (12 - 36) * 2);
    expect(okShadowScore(24, 24)).toBe(24);
  });
});
