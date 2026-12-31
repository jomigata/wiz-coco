import { describe, expect, it } from 'vitest';
import { mergeClientTherapyPracticeGuidanceLines } from './egoOkClientTherapyPracticeGuidance';

describe('mergeClientTherapyPracticeGuidanceLines', () => {
  it('returns goal plus at most two advice lines', () => {
    const merged = mergeClientTherapyPracticeGuidanceLines({
      topicSummary: '「주제」은 검사에서 안내한 CP 방향을 이번 주 딱 한 번 일상에 옮겨 보는 주제예요.',
      topicDetail:
        '측정 문장입니다. 목표는 비난·명령을 늘리기보다 원칙·거절·책임을 관계 안에서 쓰는 것입니다. 부담을 크게 하지 않고 작은 행동 한 번으로 시작하면 됩니다. 혼자 메모하며 할 수 있고, 다음 면담 때 무엇을 했는지 말로 꺼내기 좋습니다.',
      purpose: '이번 주 「주제」은 일상 한 장면에 옮겨 보는 짧은 연습이에요. 정한 날에 한 번만 시도하면 됩니다.',
      egoTherapyImpact: '이 과제는 CP 자율치료와 맞물립니다.',
    });
    expect(merged.length).toBeLessThanOrEqual(3);
    expect(merged[0]).toMatch(/목표는/);
    expect(merged.some((l) => /부담|작은 행동/.test(l))).toBe(true);
    expect(merged.some((l) => /일상 한 장면/.test(l))).toBe(false);
  });

  it('limits to three lines including goal and two advice', () => {
    const merged = mergeClientTherapyPracticeGuidanceLines({
      topicSummary: '첫 요약입니다.',
      topicDetail: '목표는 A입니다. 둘째 조언입니다. 셋째 조언입니다. 네번째 조언입니다.',
      purpose: '메타 일상 한 장면에서 한 번만.',
      egoTherapyImpact: '',
    });
    expect(merged).toHaveLength(3);
    expect(merged[0]).toContain('목표는');
  });
});