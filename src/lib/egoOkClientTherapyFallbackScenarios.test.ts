import { describe, expect, it } from 'vitest';
import { buildFallbackClientTherapyPracticalScenarios } from './egoOkClientTherapyFallbackScenarios';

describe('buildFallbackClientTherapyPracticalScenarios', () => {
  it('uses different scene headings per measure topic', () => {
    const a = buildFallbackClientTherapyPracticalScenarios(
      'CP',
      '회피 줄이기',
      '『그 까지것 아무려면 어때』 회피를 줄입니다.',
    );
    const b = buildFallbackClientTherapyPracticalScenarios(
      'CP',
      '두 의자요법',
      '두 의자요법으로 상대 입장을 먼저 말해 보며 비판 강도를 낮춥니다.',
    );
    expect(a[0]?.heading).not.toBe(b[0]?.heading);
  });

  it('picks distinct generic variants for unrelated titles', () => {
    const x = buildFallbackClientTherapyPracticalScenarios('A', '주제 X', '일반 실천 한 줄.');
    const y = buildFallbackClientTherapyPracticalScenarios('A', '주제 Y', '다른 실천 한 줄.');
    expect(x[0]?.heading).not.toBe(y[0]?.heading);
  });
});