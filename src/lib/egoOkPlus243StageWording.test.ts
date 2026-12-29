import {
  applyPlus243StageWording,
  formatScaleIdWithExactStage,
  personalizeCounselorTaskLine,
} from '@/lib/egoOkPlus243StageWording';
import { formatCurrentStageLeadIn, rawScoreToPlus243Tier } from '@/lib/egogram243Plus';

describe('egoOkPlus243StageWording', () => {
  it('formats exact scale stage chip', () => {
    expect(formatScaleIdWithExactStage('CP', 7)).toBe('CP (7단계)');
  });

  it('current stage lead-in uses band only', () => {
    const excess = rawScoreToPlus243Tier(37);
    expect(formatCurrentStageLeadIn(excess)).toBe('현재 7단계 (과잉)');
    expect(formatCurrentStageLeadIn(excess)).not.toMatch(/7~9/);
    expect(formatCurrentStageLeadIn(excess)).not.toMatch(/^[ABC]/);
  });

  it('personalizes excess CP counselor task', () => {
    const line = '과잉 CP(7~9단계)의 비판·통제가 관계에 미치는 영향을 사실 위주로 정리합니다.';
    const out = personalizeCounselorTaskLine(line, 'CP', rawScoreToPlus243Tier(37));
    expect(out).toContain('과잉 CP (7단계)');
    expect(out).not.toMatch(/7~9/);
  });

  it('fills deficit CP counselor task with actual 243+ labels', () => {
    const line =
      '현재 CP 단계·243+ 표기(A9~C1)를 설명하고, 목표를 인접 단계(현재+1)로만 합의합니다.';
    const tier = rawScoreToPlus243Tier(17);
    const out = personalizeCounselorTaskLine(line, 'CP', tier);
    expect(out).toContain('CP (2단계)');
    expect(out).not.toMatch(/243\+ 「/);
    expect(out).not.toMatch(/C−|C\+|A9/);
    expect(out).not.toMatch(/A9~C1/);
    expect(out).toContain('인접 단계(3단계)');
  });

  it('uses nine-stage digit only for stage 1 deficit CP', () => {
    const line =
      '현재 CP 단계·243+ 표기(A9~C1)를 설명하고, 목표를 인접 단계(현재+1)로만 합의합니다.';
    const tier = rawScoreToPlus243Tier(10);
    expect(tier.stage).toBe(1);
    const out = personalizeCounselorTaskLine(line, 'CP', tier);
    expect(out).toContain('CP (1단계)');
    expect(out).not.toMatch(/「C/);
  });

  it('personalizes nine-stage counselor task template', () => {
    const line =
      '현재 CP 단계·243+ 9단계 표기(1~9)를 설명하고, 목표를 인접 단계(현재+1)로만 합의합니다.';
    const tier = rawScoreToPlus243Tier(37);
    const out = personalizeCounselorTaskLine(line, 'CP', tier);
    expect(out).toContain('CP (7단계)');
    expect(out).not.toMatch(/1~9\)/);
  });

  it('normalizes recommended range label', () => {
    expect(applyPlus243StageWording('권장(4~6)보다 낮습니다.')).toContain('권장구간');
    expect(applyPlus243StageWording('권장(4~6)보다 낮습니다.')).not.toMatch(/4,\s*5,\s*6단계/);
  });
});