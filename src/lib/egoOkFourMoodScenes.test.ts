import { mergeVisualTags } from '@/lib/egoOkFourMoodVisualTags';
import { buildFourMoodCards, FOUR_MOODS_SECTION_TITLE } from '@/lib/egoOkFourMoodScenes';
import { rawScoreToPlus243Tier } from '@/lib/egogram243Plus';
import type { EgoOkReport, EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';

function mockScale(id: EgoScaleId, raw: number, pos: number, neg: number): EgoOkScaleScore {
  return {
    id,
    label: id,
    raw,
    max: 50,
    min: 10,
    threeLevel: 'B',
    fiveLevel: 'C',
    positiveRaw: pos,
    negativeRaw: neg,
    negativePercent: Math.round((neg / (pos + neg)) * 100),
  };
}

function mockReport(egogram: EgoOkScaleScore[]): EgoOkReport {
  const byScale = Object.fromEntries(
    egogram.map((s) => [
      s.id,
      { tier: rawScoreToPlus243Tier(s.raw), pattern243Letter: 'B' as const },
    ]),
  ) as EgoOkReport['pattern243Plus']['byScale'];
  return {
    itemBankId: 'test',
    patternCode: 'test',
    pattern243Plus: { codeAscii: '', codeLabel: '', byScale, groups: {} as EgoOkReport['pattern243Plus']['groups'] },
    pattern243: {
      basicPattern: '',
      sections: {},
      sectionLabels: {},
      missing: true,
      reportNo: null,
    },
    egogram,
    okgram: [
      { id: 'U+', label: 'U+', raw: 22, max: 50, min: 10 },
      { id: 'U-', label: 'U-', raw: 18, max: 50, min: 10 },
      { id: 'I+', label: 'I+', raw: 24, max: 50, min: 10 },
      { id: 'I-', label: 'I-', raw: 16, max: 50, min: 10 },
    ],
    okDifference: { uDiff: 4, iDiff: 8, uGrade: 'C', iGrade: 'B' },
    lifePosition: {
      uAxis: 4,
      iAxis: 8,
      kind: '자타긍정',
      summary: '',
      judgmentCode: '자기긍정·타인긍정',
      judgmentBracket: '「자기긍정·타인긍정」',
    },
    nonContinuityPercent: 0,
    nonContinuityPenalty: 0,
    plus243: { cpNpSum: 0, cpNpLevel: 'B', aSum: 0, aLevel: 'B', fcAcSum: 0, fcAcLevel: 'B' },
    answeredCount: 90,
    compositeChart: [],
  };
}

describe('buildFourMoodCards', () => {
  it('returns four cards with wireframe titles', () => {
    const egogram = [
      mockScale('CP', 35, 18, 14),
      mockScale('NP', 34, 20, 12),
      mockScale('A', 29, 19, 14),
      mockScale('FC', 23, 15, 12),
      mockScale('AC', 29, 16, 15),
    ];
    expect(mergeVisualTags('hui-default', [])).toContain('joy-express');
    const cards = buildFourMoodCards(mockReport(egogram));
    expect(cards).toHaveLength(4);
    expect(cards.map((c) => c.title).join('')).toBe('희노애락');
    expect(FOUR_MOODS_SECTION_TITLE).toBe('나의 네 가지 모습');
    cards.forEach((c) => {
      expect(c.caption.length).toBeGreaterThan(8);
      expect(c.sceneKey).toMatch(/^(hui|nu|ai|le)-/);
      expect(c.visualTags.length).toBeGreaterThan(0);
      expect(c.illustrationSrc).toContain(`/ego-ok/four-moods/scenes/${c.sceneKey}.jpg`);
    });
  });
});