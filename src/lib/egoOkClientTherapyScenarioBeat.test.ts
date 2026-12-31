import { describe, expect, it } from 'vitest';
import { normalizeScenarioBeat } from './egoOkClientTherapyScenarioBeat';

describe('normalizeScenarioBeat', () => {
  it('splits leading parenthesis direction from dialogue', () => {
    const norm = normalizeScenarioBeat({
      speaker: '나',
      text: '(한 박자) 지금 말씀이신가요?',
    });
    expect(norm.direction).toBe('한 박자');
    expect(norm.line).toBe('지금 말씀이신가요?');
  });

  it('treats bare parentheses as stage-only direction', () => {
    const norm = normalizeScenarioBeat({ text: '(상대 표정을 관찰)' });
    expect(norm.direction).toBe('상대 표정을 관찰');
    expect(norm.line).toBeUndefined();
  });
});