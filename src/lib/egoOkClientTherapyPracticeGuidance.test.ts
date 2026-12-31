import { describe, expect, it } from 'vitest';
import { mergeClientTherapyPracticeGuidance } from './egoOkClientTherapyPracticeGuidance';

describe('mergeClientTherapyPracticeGuidance', () => {
  it('drops duplicate chunks across summary, detail, and purpose', () => {
    const line = '이번 주 일상 한 장면에서 한 번만 해 보면 됩니다.';
    const merged = mergeClientTherapyPracticeGuidance({
      topicSummary: line,
      topicDetail: `${line} CP는 관계 안에서 기준을 씁니다.`,
      purpose: line,
    });
    expect(merged.split(line).length - 1).toBe(1);
    expect(merged).toContain('CP는 관계 안에서 기준을 씁니다');
  });

  it('preserves order: summary then unique detail then unique purpose', () => {
    const merged = mergeClientTherapyPracticeGuidance({
      topicSummary: '첫 문장입니다.',
      topicDetail: '둘째 설명입니다.',
      purpose: '실천 한 줄입니다.',
    });
    expect(merged.indexOf('첫')).toBeLessThan(merged.indexOf('둘'));
    expect(merged.indexOf('둘')).toBeLessThan(merged.indexOf('실천'));
  });
});