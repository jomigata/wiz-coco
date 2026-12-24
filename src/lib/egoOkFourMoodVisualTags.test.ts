import {
  mergeVisualTags,
  resolveHiddenTraitTag,
  SCENE_LAYER_BIBLE,
  tagsFromTraitCopy,
  TRAIT_COPY_KEYWORD_TAGS,
} from '@/lib/egoOkFourMoodVisualTags';
import { buildFourMoodCards } from '@/lib/egoOkFourMoodScenes';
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
      { id: 'U+', label: 'U+', raw: 20, max: 50, min: 10 },
      { id: 'U-', label: 'U-', raw: 24, max: 50, min: 10 },
      { id: 'I+', label: 'I+', raw: 18, max: 50, min: 10 },
      { id: 'I-', label: 'I-', raw: 22, max: 50, min: 10 },
    ],
    okDifference: { uDiff: -4, iDiff: -4, uGrade: 'C', iGrade: 'C' },
    lifePosition: {
      uAxis: -4,
      iAxis: -4,
      kind: '자타부정',
      summary: '',
      judgmentCode: '자기부정·타인부정',
      judgmentBracket: '「자기부정·타인부정」',
    },
    nonContinuityPercent: 0,
    nonContinuityPenalty: 0,
    plus243: { cpNpSum: 0, cpNpLevel: 'B', aSum: 0, aLevel: 'B', fcAcSum: 0, fcAcLevel: 'B' },
    answeredCount: 90,
    compositeChart: [],
  };
}

describe('egoOkFourMoodVisualTags', () => {
  it('maps trait copy keywords to visual tags', () => {
    expect(TRAIT_COPY_KEYWORD_TAGS.length).toBeGreaterThan(0);
    expect(TRAIT_COPY_KEYWORD_TAGS[0]!.pattern.test('따뜻한 돌봄')).toBe(true);
    const tags = tagsFromTraitCopy('따뜻한 돌봄과 규칙', '의심하거나 실망');
    expect(tags).toContain('strength-warmth');
    expect(tags).toContain('weakness-suspicion');
    expect(mergeVisualTags('hui-default', [])).toContain('joy-express');
  });

  it('has layer bible for all 24 scene keys', () => {
    expect(Object.keys(SCENE_LAYER_BIBLE)).toHaveLength(24);
  });

  it('buildFourMoodCards includes visualTags and hiddenTraitTag', () => {
    const egogram = [
      mockScale('CP', 33, 12, 18),
      mockScale('NP', 34, 14, 16),
      mockScale('A', 29, 15, 14),
      mockScale('FC', 23, 14, 12),
      mockScale('AC', 29, 12, 17),
    ];
    const cards = buildFourMoodCards(mockReport(egogram));
    cards.forEach((c) => {
      expect(c.visualTags.length).toBeGreaterThan(0);
      expect(c.layers.expression).toBeTruthy();
      expect(c.illustrationSrc).toContain(`/scenes/${c.sceneKey}.jpg`);
    });
    expect(resolveHiddenTraitTag(mockReport(egogram))).toBeTruthy();
  });
});