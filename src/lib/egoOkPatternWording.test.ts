import { buildPatternFormDetailLines } from '@/lib/egoOkPatternFormDetail';
import { adjustPattern44TraitNarrativeForEgogram } from '@/lib/egoOkPattern44TraitEnergy';
import { buildPlus243CounselBrief, counselBriefPatternCard } from '@/lib/egoOkPlus243CounselBrief';
import { pattern44FormTraitNarrativeLine } from '@/lib/egoOkPattern44Match';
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
  });

  it('formats 44-pattern display name without legacy title', () => {
    expect(formatPattern44DisplayName('원시인형 / (올C형)')).toBe('원시인형');
  });

  it('formats primitive-man narrative with inline scale parentheses when energy is low', () => {
    const eg = egFromRaw({ CP: 14, NP: 13, A: 16, FC: 13, AC: 13 });
    const canonical = pattern44FormTraitNarrativeLine('원시인형')!;
    const line = adjustPattern44TraitNarrativeForEgogram(canonical, '원시인형', eg);
    expect(line).toMatch(/책임감\(CP\)이 거의 없으며/);
    expect(line).toMatch(/표현\(FC\)이 전혀 없으면서/);
  });

  it('softens primitive-man traits when energy is in recommended band', () => {
    const eg = egFromRaw({ CP: 30, NP: 30, A: 30, FC: 30, AC: 30 });
    const canonical = pattern44FormTraitNarrativeLine('원시인형')!;
    const line = adjustPattern44TraitNarrativeForEgogram(canonical, '원시인형', eg);
    expect(line).toMatch(/권장/);
    expect(line).not.toMatch(/책임감\(CP\)이 거의 없으며/);
    expect(line).toMatch(/책임감\(CP\)이 다른 축보다 약한/);
  });

  it('keeps form-only first line and one narrative below for all-low profile', () => {
    const eg = egFromRaw({ CP: 14, NP: 13, A: 16, FC: 13, AC: 13 });
    const brief = buildPlus243CounselBrief(eg, '원시인형');
    const card = counselBriefPatternCard(brief.scales, eg, '원시인형');
    expect(card.situation).toBe('전체적으로 원시인형 형태의 사람입니다.');
    expect(card.situation).not.toMatch(/1~2단계/);
    const lines = buildPatternFormDetailLines({ egogram: eg, basicPattern: '원시인형' });
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatch(/책임감\(CP\)이 거의 없으며/);
  });

  it('softens FC deficit narrative when FC is in recommended band', () => {
    const eg = egFromRaw({ CP: 30, NP: 30, A: 30, FC: 27, AC: 30 });
    const lines = buildPatternFormDetailLines({ egogram: eg, basicPattern: 'FC 결핍형' });
    expect(lines).toHaveLength(1);
    expect(lines.join(' ')).toMatch(/권장|상대적|다른 축/);
    expect(lines.join(' ')).not.toMatch(/전혀 없/);
  });
});