import { EGO_OK_QUESTIONS } from '@/data/egoOkQuestions';
import {
  EGO_OK_MBTI_ITEM_WEIGHTS,
  estimateMbtiFromEgoOkAnswers,
  estimateMbtiFromEgoOkReport,
  resolveEgoOkMbtiEstimate,
} from '@/lib/egoOkMbtiEstimate';
import { computeEgoOkReport } from '@/lib/egoOkScoring';

function makeUniformAnswers(val: number): Record<string, number> {
  const answers: Record<string, number> = {};
  for (let i = 0; i < EGO_OK_QUESTIONS.length; i++) {
    answers[String(i)] = val;
  }
  return answers;
}

describe('egoOkMbtiEstimate (99문항 가중 수식)', () => {
  it('excludes validity items and keeps positive/negative weights balanced per axis', () => {
    const validityNos = new Set(
      EGO_OK_QUESTIONS.filter((q) => q.scaleKind === 'validity').map((q) => q.no),
    );
    for (const axis of ['EI', 'SN', 'TF', 'JP'] as const) {
      const entries = EGO_OK_MBTI_ITEM_WEIGHTS[axis];
      let pos = 0;
      let neg = 0;
      for (const e of entries) {
        expect(e.no).toBeGreaterThanOrEqual(1);
        expect(e.no).toBeLessThanOrEqual(99);
        expect(validityNos.has(e.no)).toBe(false);
        if (e.weight > 0) pos += e.weight;
        else neg += Math.abs(e.weight);
      }
      // 양/음 가중치 비율이 0.85 ~ 1.15 이내로 대칭 균형 유지
      const ratio = pos / neg;
      expect(ratio).toBeGreaterThanOrEqual(0.85);
      expect(ratio).toBeLessThanOrEqual(1.15);
    }
  });

  it('produces neutral 50/50 percentages when all 99 items are answered 3', () => {
    const est = estimateMbtiFromEgoOkAnswers(makeUniformAnswers(3));
    expect(est.source).toBe('items99');
    expect(est.type).toHaveLength(4);
    for (const axis of est.axes) {
      expect(axis.leftPercent).toBe(50);
      expect(axis.rightPercent).toBe(50);
      expect(axis.strength).toBe('borderline');
    }
  });

  it('classifies ESTJ-like and INFP-like answer patterns accurately', () => {
    const estjAnswers = makeUniformAnswers(3);
    // E, S, T, J 성향 문항에 5점 / I, N, F, P 성향 문항에 1점
    for (const axis of ['EI', 'SN', 'TF', 'JP'] as const) {
      for (const e of EGO_OK_MBTI_ITEM_WEIGHTS[axis]) {
        estjAnswers[String(e.no - 1)] = e.weight > 0 ? 5 : 1;
      }
    }
    const estj = estimateMbtiFromEgoOkAnswers(estjAnswers);
    expect(estj.type).toBe('ESTJ');
    for (const axis of estj.axes) {
      expect(axis.dominantPercent).toBeGreaterThanOrEqual(65);
      expect(axis.strength).toBe('clear');
    }

    const infpAnswers = makeUniformAnswers(3);
    for (const axis of ['EI', 'SN', 'TF', 'JP'] as const) {
      for (const e of EGO_OK_MBTI_ITEM_WEIGHTS[axis]) {
        infpAnswers[String(e.no - 1)] = e.weight > 0 ? 1 : 5;
      }
    }
    const infp = estimateMbtiFromEgoOkAnswers(infpAnswers);
    expect(infp.type).toBe('INFP');
    for (const axis of infp.axes) {
      expect(axis.dominantPercent).toBeGreaterThanOrEqual(65);
      expect(axis.strength).toBe('clear');
    }
  });

  it('attaches items99 mbtiEstimate in computeEgoOkReport and falls back to subscales14 when omitted', () => {
    const answers = makeUniformAnswers(3);
    // F + P + N + E 쪽 응답 강조 (ENFP 성향)
    for (const e of EGO_OK_MBTI_ITEM_WEIGHTS.EI) {
      answers[String(e.no - 1)] = e.weight > 0 ? 5 : 2;
    }
    for (const e of EGO_OK_MBTI_ITEM_WEIGHTS.TF) {
      answers[String(e.no - 1)] = e.weight < 0 ? 5 : 2;
    }

    const report = computeEgoOkReport(answers, 'female');
    expect(report.mbtiEstimate?.source).toBe('items99');
    expect(report.mbtiEstimate?.axes[0].dominant).toBe('E');
    expect(report.mbtiEstimate?.axes[2].dominant).toBe('F');
    expect(resolveEgoOkMbtiEstimate(report).source).toBe('items99');

    // 저장된 구 리포트(mbtiEstimate 없음) 폴백 검증
    const legacy = { ...report, mbtiEstimate: undefined };
    const fallback = resolveEgoOkMbtiEstimate(legacy);
    expect(fallback.source).toBe('subscales14');
    expect(fallback.type).toHaveLength(4);
    expect(fallback.compactScoreCaption).toMatch(/^[EI]\d+·[SN]\d+·[TF]\d+·[JP]\d+$/);
    expect(estimateMbtiFromEgoOkReport(legacy).type).toBe(fallback.type);
  });
});
