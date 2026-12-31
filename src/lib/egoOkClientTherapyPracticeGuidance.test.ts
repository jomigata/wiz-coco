import { describe, expect, it } from 'vitest';
import { mergeClientTherapyPracticeGuidanceLines } from './egoOkClientTherapyPracticeGuidance';

describe('mergeClientTherapyPracticeGuidanceLines', () => {
  it('drops duplicate chunks across summary, detail, and purpose', () => {
    const line = '이번 주 일상 한 장면에서 한 번만 해 보면 됩니다.';
    const merged = mergeClientTherapyPracticeGuidanceLines({
      topicSummary: line,
      topicDetail: `${line} CP는 관계 안에서 기준을 씁니다.`,
      purpose: line,
    });
    expect(merged.filter((l) => l === line).length).toBe(1);
    expect(merged.some((l) => l.includes('CP는 관계 안에서 기준을 씁니다'))).toBe(true);
  });

  it('preserves order: summary then unique detail then unique purpose', () => {
    const merged = mergeClientTherapyPracticeGuidanceLines({
      topicSummary: '첫 문장입니다.',
      topicDetail: '둘째 설명입니다.',
      purpose: '실천 한 줄입니다.',
    });
    expect(merged[0]).toContain('첫');
    expect(merged[1]).toContain('둘');
    expect(merged[2]).toContain('실천');
  });
});