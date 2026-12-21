import { buildPatternFormDetailLines } from '@/lib/egoOkPatternFormDetail';
import {
  buildPlus243CounselBrief,
  counselBriefPatternCard,
  counselBriefProfileOutlineLine,
} from '@/lib/egoOkPlus243CounselBrief';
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

  it('prefixes AC compliance wording with 눈치보거나 except mutual-yield items', () => {
    expect(sanitizeEgoOkPatternCopy('상대방의 감정에 맞추려고 하는 동기')).toBe(
      '상대방의 감정에 눈치보거나 맞추려고 하는 동기',
    );
    expect(sanitizeEgoOkPatternCopy('의견이 엇갈리면, 상대와 조금씩 양보해 맞추려는 편이다.')).toBe(
      '의견이 엇갈리면, 상대와 조금씩 양보해 맞추려는 편이다.',
    );
    expect(sanitizeEgoOkPatternCopy('숫자에 무리하게 맞추려 하지 않아도 됩니다.')).toBe(
      '숫자에 무리하게 맞추려 하지 않아도 됩니다.',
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

  it('uses exam outline in counsel card instead of form-type opening', () => {
    const eg = egFromRaw({ CP: 14, NP: 13, A: 16, FC: 13, AC: 13 });
    const brief = buildPlus243CounselBrief(eg, '원시인형');
    const card = counselBriefPatternCard(brief.scales, eg, '원시인형');
    expect(card.situation).toMatch(/주력은|다섯 자아가 모두/);
    expect(card.situation).not.toMatch(/형태의 사람/);
    expect(card.profileTraitLines).toBeUndefined();
    const legacyNarrative = buildPatternFormDetailLines({ egogram: eg, basicPattern: '원시인형' });
    expect(legacyNarrative[0]).toMatch(/책임감\(CP\)/);
  });

  it('keeps outline-only hero for recommended-band vs all-C form', () => {
    const eg = egFromRaw({ CP: 30, NP: 30, A: 30, FC: 27, AC: 30 });
    const brief = buildPlus243CounselBrief(eg, '원시인형');
    const card = counselBriefPatternCard(brief.scales, eg, '원시인형');
    expect(card.situation).toMatch(/권장/);
    expect(card.situation).not.toMatch(/형태의 사람/);
    expect(card.profileTraitLines).toBeUndefined();
    expect(pattern44FormEnergyMismatchLine('원시인형', eg, '원시인형')).toMatch(/다만/);
  });

  it('describes FC deficit counsel card from measured traits not type narrative', () => {
    const eg = egFromRaw({ CP: 40, NP: 17, A: 40, FC: 30, AC: 40 });
    const brief = buildPlus243CounselBrief(eg, 'FC 결핍형');
    const card = counselBriefPatternCard(brief.scales, eg, 'FC 결핍형');
    const outline = counselBriefProfileOutlineLine(brief.scales);
    expect(outline).toMatch(/주력은/);
    expect(card.situation).not.toMatch(/형태의 사람/);
    expect(card.profileTraitLines).toBeUndefined();
  });
});