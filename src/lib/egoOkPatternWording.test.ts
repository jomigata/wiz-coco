import { buildPatternFormDetailLines, parsePatternFormFocal } from '@/lib/egoOkPatternFormDetail';
import { sanitizeEgoOkPatternCopy } from '@/lib/egoOkPatternWording';
import { formatPattern44DisplayName } from '@/lib/egoOkPattern44Match';
import { rawScoreToPlus243Tier } from '@/lib/egogram243Plus';
import type { CounselScaleRow } from '@/lib/egoOkPlus243CounselBrief';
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

function holdScales(eg: EgoOkScaleScore[]): CounselScaleRow[] {
  return eg.map((s) => {
    const stage = rawScoreToPlus243Tier(s.raw).stage;
    return {
      id: s.id,
      name: s.id,
      stage,
      bandLabel: '권장',
      action: 'hold' as const,
      actionLabel: '유지',
      focus: '',
    };
  });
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

  it('builds style line plus energy lines for absolute FC deficit', () => {
    const eg = egFromRaw({ CP: 38, NP: 37, A: 36, FC: 18, AC: 35 });
    const lines = buildPatternFormDetailLines({ egogram: eg, basicPattern: 'FC 결핍형' });
    expect(lines.length).toBeGreaterThanOrEqual(2);
    expect(lines.length).toBeLessThanOrEqual(3);
    expect(lines[0]).toMatch(/특징|스타일/);
    const joined = lines.join(' ');
    expect(joined).not.toMatch(/[0-9%]/);
    expect(joined).toMatch(/「FC 결핍형」/);
    expect(joined).toMatch(/에너지|드러나/);
  });

  it('explains relative FC deficit when all scales are in recommended band', () => {
    const eg = egFromRaw({ CP: 30, NP: 30, A: 30, FC: 27, AC: 30 });
    const lines = buildPatternFormDetailLines({
      egogram: eg,
      basicPattern: 'FC 결핍형',
      scales: holdScales(eg),
    });
    expect(lines.length).toBeGreaterThan(0);
    const joined = lines.join(' ');
    expect(joined).toMatch(/「FC 결핍형」/);
    expect(joined).toMatch(/권장|크게 부족한|에너지/);
  });
});