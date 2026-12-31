import { rawScoreToPlus243Tier } from '@/lib/egogram243Plus';
import {
  buildEgoScaleCounselFlowStatusPrompt,
  buildEgoScaleOverviewContent,
  buildEgoScaleSelfHelpOverviewBlock,
} from '@/lib/egoOkScaleTraitNarrative';
import type { EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';

function mockScale(id: EgoScaleId, raw: number): EgoOkScaleScore {
  return {
    id,
    label: id,
    raw,
    max: 50,
    min: 10,
    threeLevel: 'B',
    fiveLevel: 'C',
    positiveRaw: 18,
    negativeRaw: 12,
    negativePercent: 40,
  };
}

describe('ego scale self-help overview block', () => {
  it('adds fourth 자율치료 block when egogram is passed', () => {
    const egogram = (['CP', 'NP', 'A', 'FC', 'AC'] as const).map((id) => mockScale(id, 30));
    const scale = egogram[0]!;
    const entry = { tier: rawScoreToPlus243Tier(scale.raw), pattern243Letter: 'B' as const };
    const content = buildEgoScaleOverviewContent(scale.id, scale, entry as never, [], { egogram });
    expect(content.blocks.map((b) => b.title)).toEqual([
      '특성',
      '상담 포인트',
      '연계 이고그램간의 관계',
      '자율치료',
    ]);
    const selfHelp = buildEgoScaleSelfHelpOverviewBlock('CP', egogram);
    expect(selfHelp.lines[0]).toContain('주제 중 하나');
    expect(selfHelp.lines.length).toBeGreaterThan(1);
  });

  it('status prompt for CP excess aligns with stage guidance', () => {
    const egogram = [
      mockScale('CP', 38),
      mockScale('NP', 33),
      mockScale('A', 39),
      mockScale('FC', 32),
      mockScale('AC', 37),
    ];
    const status = buildEgoScaleCounselFlowStatusPrompt('CP', egogram);
    expect(status).toMatch(/7단계.*과잉/);
    expect(status).not.toMatch(/순응하는 아이\(AC\)는 7단계/);
  });
});