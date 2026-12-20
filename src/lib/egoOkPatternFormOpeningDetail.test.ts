import { buildPatternFormTypeOpening } from '@/lib/egoOkPatternStyleLead';
import type { EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';

const sampleScale = {
  label: 'scale',
  max: 50,
  min: 10,
  threeLevel: 'B' as const,
  fiveLevel: 'C' as const,
  positiveRaw: 12,
  negativeRaw: 8,
  negativePercent: 40,
};

function mockEgogram(rawById: Record<EgoScaleId, number>): EgoOkScaleScore[] {
  return (['CP', 'NP', 'A', 'FC', 'AC'] as const).map((id) => ({
    ...sampleScale,
    id,
    raw: rawById[id],
    label: id,
    negativePercent: id === 'FC' ? 35 : 42,
  }));
}

describe('egoOkPatternFormOpeningDetail', () => {
  it('appends parenthesis with 243 code and stages when detail input provided', () => {
    const eg = mockEgogram({ CP: 38, NP: 37, A: 36, FC: 18, AC: 35 });
    const line = buildPatternFormTypeOpening(eg, 'FC 결핍형', {
      patternCode: 'AAACA',
      lifePositionKind: '타인긍정',
      okgram: [
        { id: 'U+', label: 'U+', raw: 28, max: 50, min: 10 },
        { id: 'U-', label: 'U-', raw: 22, max: 50, min: 10 },
        { id: 'I+', label: 'I+', raw: 20, max: 50, min: 10 },
        { id: 'I-', label: 'I-', raw: 30, max: 50, min: 10 },
      ],
    });
    expect(line).toMatch(/FC 결핍형 형태의 사람입니다\. \(/);
    expect(line).toContain('AAACA');
    expect(line).toMatch(/CP 우세|NP 우세|A 우세/);
    expect(line).toContain('인생태도');
    expect(line).toContain('오케이');
  });
});