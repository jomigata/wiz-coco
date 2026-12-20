import {
  buildPatternFormDetailLines,
  parsePatternFormFocal,
  summarizeCounselAttentionFromTopics,
} from '@/lib/egoOkPatternFormDetail';
import { buildPlus243CounselBrief } from '@/lib/egoOkPlus243CounselBrief';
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

  it('adds trait lines and counsel attention sentence under form opener', () => {
    const eg = egFromRaw({ CP: 38, NP: 37, A: 36, FC: 18, AC: 35 });
    const brief = buildPlus243CounselBrief(eg, 'FC 결핍형');
    const lines = buildPatternFormDetailLines({
      egogram: eg,
      basicPattern: 'FC 결핍형',
      scales: brief.scales,
      topics: brief.topics,
    });
    expect(lines.length).toBeGreaterThanOrEqual(2);
    expect(lines[0]).toMatch(/「FC 결핍형」/);
    expect(lines[lines.length - 1]).toMatch(/상담 주제|상담에 꼭 필요한 주제/);
    const joined = lines.join(' ');
    expect(joined).not.toMatch(/\d+단계|[%]/);
  });

  it('summarizes excess scales from counsel topics', () => {
    const scales: CounselScaleRow[] = [
      {
        id: 'CP',
        name: 'CP',
        stage: 8,
        bandLabel: '과잉',
        action: 'lower-urgent',
        actionLabel: '내리기',
        focus: '',
      },
    ];
    const line = summarizeCounselAttentionFromTopics([], scales);
    expect(line).toMatch(/통제·비판/);
  });
});