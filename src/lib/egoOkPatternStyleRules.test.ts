import { buildPatternStyleOpening } from '@/lib/egoOkPatternStyleLead';
import { scorePatternStyleTraits } from '@/lib/egoOkPatternStyleRules';
import type { EgoScaleId } from '@/lib/egoOkScoring';

const sampleScale = {
  label: 'scale',
  raw: 30,
  max: 50,
  min: 10,
  threeLevel: 'B' as const,
  fiveLevel: 'C' as const,
  positiveRaw: 0,
  negativeRaw: 0,
  negativePercent: 0,
};

/** stage 목표에 가깝게 raw 매핑 (plus243 테스트와 동일 raw 대역) */
function mockEgogram(rawById: Record<EgoScaleId, number>) {
  return (['CP', 'NP', 'A', 'FC', 'AC'] as const).map((id) => ({
    ...sampleScale,
    id,
    raw: rawById[id],
    label: id,
  }));
}

describe('pattern style rules from 243+ stages', () => {
  it('CP·NP both excess surfaces tension traits with pair gloss', () => {
    // CP·NP 모두 7단계 이상(과잉) — 35raw는 6단계(권장)라 쌍 규칙이 양가로만 잡힘
    const eg = mockEgogram({ CP: 38, NP: 37, A: 30, FC: 30, AC: 30 });
    const scored = scorePatternStyleTraits(eg);
    const words = scored.map((t) => t.word);
    expect(words).toContain('우유부단');
    const balanced = mockEgogram({ CP: 30, NP: 30, A: 30, FC: 30, AC: 30 });
    const line = buildPatternStyleOpening(balanced, undefined, '우유 부단형 / (N형)');
    expect(line).toBe('전체적으로 우유 부단형 / (N형) 형태의 사람입니다.');
  });

  it('all recommended uses 44-form line when bank pattern is set', () => {
    const eg = mockEgogram({ CP: 30, NP: 30, A: 30, FC: 30, AC: 30 });
    const line = buildPatternStyleOpening(eg, undefined, '중용형 / (올B형)');
    expect(line).toBe('전체적으로 중용형 / (올B형) 형태의 사람입니다.');
  });
});