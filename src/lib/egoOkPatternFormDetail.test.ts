import { buildPattern44FormDetailLines } from '@/lib/egoOkPatternFormDetail';
import type { EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';

const base = {
  label: 'x',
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
    ...base,
    id,
    raw: rawById[id],
    label: id,
  }));
}

describe('egoOkPatternFormDetail', () => {
  it('returns detail lines when 44-form opening applies', () => {
    const eg = mockEgogram({ CP: 38, NP: 37, A: 36, FC: 18, AC: 35 });
    const lines = buildPattern44FormDetailLines({
      egogram: eg,
      basicPattern: 'FC 결핍형',
      patternCode: 'AAACA',
      lifePosition: { kind: '+/+', summary: 'I+U+ 낙관·신뢰' },
    });
    expect(lines.length).toBeGreaterThan(3);
    expect(lines[0]).toMatch(/243\+ AAACA/);
    expect(lines.some((l) => l.includes('앞서는'))).toBe(true);
    expect(lines.some((l) => l.includes('오케이'))).toBe(true);
  });

});