import {
  buildTraitScaleIntegratedNarrative,
  toPlainTraitOverviewLanguage,
} from '@/lib/egoOkTraitOverviewSummary';
import { getManualNineStageBlock } from '@/lib/egogramManualNineStage';
import { buildEgogramPolarityRows } from '@/lib/egoOkEgogramPolarity';
import { rawScoreToPlus243Tier } from '@/lib/egogram243Plus';
const sampleScale = {
  id: 'A' as const,
  label: '성인 자아',
  raw: 30,
  max: 50,
  min: 10,
  threeLevel: 'B' as const,
  fiveLevel: 'C' as const,
  positiveRaw: 0,
  negativeRaw: 0,
  negativePercent: 0,
};

const FORBIDDEN_IN_SCALE_BODY =
  /(?:\d+%|\d+점|\d+단계|이고그램|오케이그램|243\+?|\b(?:CP|NP|FC|AC)\b)/;

describe('trait overview scale narratives', () => {
  it('uses plain pros/cons sentences without scores or jargon', () => {
    const egogram = [
      { ...sampleScale, id: 'CP' as const, raw: 38, positiveRaw: 22, negativeRaw: 16, label: 'CP' },
      { ...sampleScale, id: 'NP' as const, raw: 28, positiveRaw: 18, negativeRaw: 12, label: 'NP' },
      { ...sampleScale, id: 'A' as const, raw: 42, positiveRaw: 14, negativeRaw: 22, label: 'A' },
      { ...sampleScale, id: 'FC' as const, raw: 30, positiveRaw: 20, negativeRaw: 10, label: 'FC' },
      { ...sampleScale, id: 'AC' as const, raw: 26, positiveRaw: 16, negativeRaw: 14, label: 'AC' },
    ];
    const polarityById = Object.fromEntries(buildEgogramPolarityRows(egogram).map((r) => [r.id, r]));
    const bodies = egogram.map((scale) => {
      const tier = rawScoreToPlus243Tier(scale.raw);
      const block = getManualNineStageBlock(scale.id, tier.stage);
      return buildTraitScaleIntegratedNarrative(
        scale,
        block.trait,
        block.strengths.filter(Boolean),
        block.cautions.filter(Boolean),
        polarityById[scale.id]!,
      ).body;
    });
    expect(bodies).toHaveLength(5);
    for (const body of bodies) {
      expect(body).toMatch(/^장점:/);
      expect(body).toMatch(/단점:/);
      expect(body).not.toMatch(FORBIDDEN_IN_SCALE_BODY);
    }
  });

  it('strips jargon tokens in plain language helper', () => {
    expect(toPlainTraitOverviewLanguage('CP 7단계 긍정 58% 이고그램')).not.toMatch(FORBIDDEN_IN_SCALE_BODY);
  });
});