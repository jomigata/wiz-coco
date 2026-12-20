import { buildPatternFormDetailLines, parsePatternFormFocal } from '@/lib/egoOkPatternFormDetail';
import { pattern44FormTraitGarlandLines } from '@/lib/egoOkPattern44Match';
import { sanitizeEgoOkPatternCopy } from '@/lib/egoOkPatternWording';
import { formatPattern44DisplayName } from '@/lib/egoOkPattern44Match';
import type { EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';

function egFromRaw(rawById: Record<EgoScaleId, number>): EgoOkScaleScore[] {
  const sample = {
    label: 'CP',
    max: 50,
    min: 10,
    threeLevel: 'B' as const,
    fiveLevel: 'C' as const,
    positiveRaw: 12,
    negativeRaw: 8,
    negativePercent: 30,
  };
  return (['CP', 'NP', 'A', 'FC', 'AC'] as const).map((id) => ({
    ...sample,
    id,
    raw: rawById[id],
    label: id,
  })) as EgoOkScaleScore[];
}

describe('egoOkPatternWording', () => {
  it('replaces legacy autism-type labels with FC deficit wording', () => {
    expect(sanitizeEgoOkPatternCopy('자폐증형 혹은 FC결핍형')).toBe('FC 결핍형');
    expect(sanitizeEgoOkPatternCopy('전체적으로 자폐증형 형태의 사람입니다.')).toBe(
      '전체적으로 FC 결핍형 형태의 사람입니다.',
    );
    expect(sanitizeEgoOkPatternCopy('자폐적인 경향')).toBe('폐쇄적인 경향');
  });

  it('formats 44-pattern display name without legacy title', () => {
    expect(formatPattern44DisplayName('FC 결핍형 / (FC결핍형)')).toBe('FC 결핍형');
    expect(formatPattern44DisplayName('자폐증형 / (FC결핍형)')).toBe('FC 결핍형');
  });

  it('parses focal scale from basicPattern', () => {
    expect(parsePatternFormFocal('FC 결핍형')).toEqual({ id: 'FC', kind: 'deficit' });
  });

  it('builds garland trait lines with CP NP A FC AC markers', () => {
    const lines = pattern44FormTraitGarlandLines('FC 결핍형');
    expect(lines.length).toBeGreaterThan(0);
    expect(lines.length).toBeLessThanOrEqual(3);
    const joined = lines.join(' ');
    expect(joined).toMatch(/「FC 결핍형」/);
    expect(joined).toMatch(/FC 감정·표현/);
    expect(joined).toMatch(/CP 책임·원칙/);
  });

  it('exposes garland lines under 44-form opener', () => {
    const eg = egFromRaw({ CP: 38, NP: 37, A: 36, FC: 18, AC: 35 });
    const lines = buildPatternFormDetailLines({ egogram: eg, basicPattern: 'FC 결핍형' });
    expect(lines.length).toBeGreaterThan(0);
    expect(lines.length).toBeLessThanOrEqual(3);
    expect(lines.join(' ')).toMatch(/FC 감정·표현/);
  });
});