import { buildPatternFormDetailLines } from '@/lib/egoOkPatternFormDetail';
import { buildPlus243CounselBrief, counselBriefPatternCard } from '@/lib/egoOkPlus243CounselBrief';
import { pattern44FormEnergyMismatchLine, pattern44FormTraitNarrativeLine } from '@/lib/egoOkPattern44Match';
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

  it('formats primitive-man narrative with inline scale parentheses', () => {
    const line = pattern44FormTraitNarrativeLine('원시인형');
    expect(line).toMatch(/^「원시인형」은/);
    expect(line).toMatch(/책임감\(CP\)이 거의 없으며/);
    expect(line).toMatch(/정\(NP\)이 없고/);
    expect(line).toMatch(/지성적\(A\)이지도 않고/);
    expect(line).toMatch(/표현\(FC\)이 전혀 없으면서/);
    expect(line).toMatch(/고집\(AC\)까지 있는/);
  });

  it('keeps form-only first line and one narrative below for all-low profile', () => {
    const eg = egFromRaw({ CP: 14, NP: 13, A: 16, FC: 13, AC: 13 });
    const brief = buildPlus243CounselBrief(eg, '원시인형');
    const card = counselBriefPatternCard(brief.scales, eg, '원시인형');
    expect(card.situation).toBe('전체적으로 원시인형 형태의 사람입니다.');
    expect(card.situation).not.toMatch(/1~2단계/);
    const lines = buildPatternFormDetailLines({ egogram: eg, basicPattern: '원시인형' });
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatch(/책임감\(CP\)/);
    expect(lines.some((l) => l.includes('다만'))).toBe(false);
  });

  it('adds mismatch note when form is all-C type but energy is in recommended band', () => {
    const eg = egFromRaw({ CP: 30, NP: 30, A: 30, FC: 27, AC: 30 });
    const mismatch = pattern44FormEnergyMismatchLine('원시인형', eg, '원시인형');
    expect(mismatch).toMatch(/권장/);
    expect(mismatch).not.toMatch(/형태 전형보다/);
    const lines = buildPatternFormDetailLines({ egogram: eg, basicPattern: '원시인형' });
    expect(lines.length).toBe(2);
    expect(lines[1]).toMatch(/다만/);
  });

  it('describes FC deficit form mismatch with actual exam traits not abstract comparison', () => {
    const eg = egFromRaw({ CP: 40, NP: 17, A: 40, FC: 30, AC: 40 });
    const mismatch = pattern44FormEnergyMismatchLine('FC 결핍형', eg, 'FC 결핍형');
    expect(mismatch).toMatch(/다만 실제 검사에서는/);
    expect(mismatch).toMatch(/감정·표현\(FC\)은 표현과 즐거움이 어느 정도 살아 있음/);
    expect(mismatch).toMatch(/정\(NP\)은 돌봄·격려가 비어/);
    expect(mismatch).not.toMatch(/형태 전형보다/);
    expect(mismatch).not.toMatch(/에너지 양·자아 관계상/);
  });
});