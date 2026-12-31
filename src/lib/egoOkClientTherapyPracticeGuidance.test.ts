import { describe, expect, it } from 'vitest';
import { buildClientTherapyGuidanceDisplayLines } from './egoOkClientTherapyPracticeGuidance';

const basePlaybook = {
  topicSummary: '「주제」은 검사에서 안내한 CP 방향을 이번 주 딱 한 번 일상에 옮겨 보는 주제예요.',
  topicDetail:
    '측정 문장입니다. 목표는 비난·명령을 늘리기보다 원칙·거절·책임을 관계 안에서 쓰는 것입니다. 부담을 크게 하지 않고 작은 행동 한 번으로 시작하면 됩니다. 혼자 메모하며 할 수 있고, 다음 면담 때 무엇을 했는지 말로 꺼내기 좋습니다.',
  purpose: '이번 주 「주제」은 일상 한 장면에 옮겨 보는 짧은 연습이에요. 정한 날에 한 번만 시도하면 됩니다.',
  egoTherapyImpact:
    '이 과제는 CP 자율치료와 맞물립니다. 한 번 시도해 보면 상담에서 정한 CP 치료가 실제 관계·일상에서 어떻게 느껴지는지 감을 잡기 쉬워집니다.',
  whySelfHelp:
    '검사에서 안내한 실천 방향과 이어지는 주제입니다. 상담 없이도 일상 한 장면에서 한 번만 옮겨 보기 좋습니다.',
  expectedEffects: [
    '부담을 크게 하지 않고 작은 행동 한 번으로 시작할 수 있어요.',
    '「두 의자요법」을 시도하면 CP(비판적 부모) 쪽 변화가 일상 장면과 연결되는 감이 생길 수 있어요.',
    '이 주제와 관련해 상대 반응·내 기분을 짧게라도 알아차릴 수 있어요.',
    '“한 번 해 봤다”는 경험이 CP 자율치료를 이어가게 합니다.',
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

  it('keeps only one daily-life bridge sentence across blocks', () => {
    const { practiceLines, expectedEffectLines } =
      buildClientTherapyGuidanceDisplayLines(basePlaybook);
    const bridge = [...practiceLines, ...expectedEffectLines].filter(
      (l) => /일상.*연결|감을 잡기|연결되는 감/.test(l),
    );
    expect(bridge.length).toBeLessThanOrEqual(1);
    expect(practiceLines.some((p) => /감을 잡기/.test(p))).toBe(false);
    expect(expectedEffectLines.some((e) => /일상 장면과 연결/.test(e))).toBe(false);
    expect(expectedEffectLines.length).toBeGreaterThanOrEqual(2);
  });
});