import { describe, expect, it } from 'vitest';
import { buildClientTherapyGuidanceDisplayLines } from './egoOkClientTherapyPracticeGuidance';

const basePlaybook = {
  topicSummary: '「주제」은 검사에서 안내한 CP 방향을 이번 주 딱 한 번 일상에 옮겨 보는 주제예요.',
  topicDetail:
    '측정 문장입니다. 목표는 비난·명령을 늘리기보다 원칙·거절·책임을 관계 안에서 쓰는 것입니다. 부담을 크게 하지 않고 작은 행동 한 번으로 시작하면 됩니다. 혼자 메모하며 할 수 있고, 다음 면담 때 무엇을 했는지 말로 꺼내기 좋습니다.',
  purpose: '이번 주 「주제」은 일상 한 장면에 옮겨 보는 짧은 연습이에요. 정한 날에 한 번만 시도하면 됩니다.',
  egoTherapyImpact: '이 과제는 CP 자율치료와 맞물립니다.',
  expectedEffects: [
    '부담을 크게 하지 않고 작은 행동 한 번으로 시작할 수 있어요.',
    'CP 쪽 변화가 일상 장면과 연결되는 감이 생길 수 있어요.',
    '상담 때 최근 사례를 구체적으로 말하기 쉬워져요.',
  ],
};

describe('buildClientTherapyGuidanceDisplayLines', () => {
  it('fills practice up to three non-meta lines', () => {
    const { practiceLines } = buildClientTherapyGuidanceDisplayLines(basePlaybook);
    expect(practiceLines.length).toBeLessThanOrEqual(3);
    expect(practiceLines[0]).toMatch(/목표는/);
    expect(practiceLines.some((l) => /일상 한 장면/.test(l))).toBe(false);
  });

  it('drops expected lines that repeat practice wording', () => {
    const { practiceLines, expectedEffectLines } =
      buildClientTherapyGuidanceDisplayLines(basePlaybook);
    expect(practiceLines.some((p) => p.includes('부담을 크게'))).toBe(true);
    expect(expectedEffectLines.some((e) => e.includes('부담을 크게'))).toBe(false);
    expect(expectedEffectLines.length).toBeLessThanOrEqual(3);
  });
});