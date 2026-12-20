import { buildPatternFormContextLines } from '@/lib/egoOkPatternFormContext';
import { counselBriefPatternCard } from '@/lib/egoOkPlus243CounselBrief';
import type { EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';
import { buildPlus243CounselBrief } from '@/lib/egoOkPlus243CounselBrief';

const sampleScale = {
  label: 'scale',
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
    ...sampleScale,
    id,
    raw: rawById[id],
    label: id,
    negativePercent: id === 'FC' ? 38 : 40,
  }));
}

describe('egoOkPatternFormContext', () => {
  it('builds two compact lines when 44-form line applies', () => {
    const eg = mockEgogram({ CP: 38, NP: 37, A: 36, FC: 18, AC: 35 });
    const brief = buildPlus243CounselBrief(eg, 'FC 결핍형');
    const lines = buildPatternFormContextLines(
      eg,
      brief.scales,
      'FC 결핍형',
      'AAACA',
      '타인긍정',
    );
    expect(lines).toHaveLength(2);
    expect(lines[0]).toMatch(/^243\+ AAACA/);
    expect(lines[0]).toMatch(/FC/);
    expect(lines[1]).toMatch(/앞섬/);
    expect(lines[1]).toMatch(/인생태도/);
  });

  it('attaches formContextLines on counsel brief pattern card', () => {
    const eg = mockEgogram({ CP: 38, NP: 37, A: 36, FC: 18, AC: 35 });
    const brief = buildPlus243CounselBrief(eg, 'FC 결핍형');
    const card = counselBriefPatternCard(brief.scales, eg, 'FC 결핍형', {
      patternCode: 'AAACA',
      lifeKind: '타인긍정',
    });
    expect(card.formContextLines?.length).toBeGreaterThan(0);
    expect(card.situation).toMatch(/FC 결핍형 형태의 사람입니다/);
  });
});