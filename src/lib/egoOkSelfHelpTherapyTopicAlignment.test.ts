import { describe, expect, it } from 'vitest';
import type { EgoOkScaleScore, EgoScaleId } from './egoOkScoring';
import { isPlus243RecommendedStage, type Plus243Stage } from './egogram243Plus';
import {
  buildManualNineStageInsight,
  buildSelfHelpTherapyScalePlan,
  resolveManualInsightRole,
} from './egogramManualNineStage';
import {
  RECOMMENDED_CLIENT_THERAPY_EXAMPLES,
  shortClientTherapyTitleFromMeasure as shortClientTherapyTitle,
} from './egoOkSelfHelpTherapyRecommended';

const SCALE_IDS: EgoScaleId[] = ['CP', 'NP', 'A', 'FC', 'AC'];

/** 243+ 티어 중앙 raw (단계별 검증용) */
const MID_RAW_BY_STAGE: Record<Plus243Stage, number> = {
  1: 12,
  2: 16,
  3: 21,
  4: 25,
  5: 30,
  6: 34,
  7: 38,
  8: 43,
  9: 48,
};

function scaleStub(scaleId: EgoScaleId, raw: number): EgoOkScaleScore {
  return {
    id: scaleId,
    label: scaleId,
    raw,
    min: 10,
    max: 50,
    threeLevel: 'B',
    fiveLevel: 'C',
    positiveRaw: 0,
    negativeRaw: 0,
    negativePercent: 0,
  };
}

describe('내담자 자율치료 실천 주제 ↔ 자아·단계 문제 정합', () => {
  for (const scaleId of SCALE_IDS) {
    for (let stage = 1 as Plus243Stage; stage <= 9; stage++) {
      const raw = MID_RAW_BY_STAGE[stage];
      it(`${scaleId} ${stage}단계 — 주제가 단계 방향(부족↑/과잉↓/권장 유지)과一致`, () => {
        const scale = scaleStub(scaleId, raw);
        const plan = buildSelfHelpTherapyScalePlan(scale);
        const role = resolveManualInsightRole(stage, 'neutral');
        const insight = buildManualNineStageInsight(scaleId, raw, role);

        expect(plan.stage).toBe(stage);
        expect(plan.scaleId).toBe(scaleId);

        if (isPlus243RecommendedStage(stage)) {
          expect(plan.inRecommended).toBe(true);
          const expectedTitles = RECOMMENDED_CLIENT_THERAPY_EXAMPLES[scaleId].map((e) => e.title);
          expect(plan.clientTherapyExamples.map((e) => e.title)).toEqual(expectedTitles);
          expect(plan.guidanceLines.some((l) => l.includes('유지') || l.includes('권장구간'))).toBe(true);
          return;
        }

        expect(plan.inRecommended).toBe(false);
        const expectedMeasures = insight.measures;
        if (stage <= 3) {
          expect(insight.measures).toBe(expectedMeasures);
          expect(plan.guidanceLines.some((l) => l.includes('부족') || l.includes('올리'))).toBe(true);
        } else {
          expect(stage >= 7).toBe(true);
          expect(plan.guidanceLines.some((l) => l.includes('과잉') || l.includes('내리'))).toBe(true);
        }

        expect(plan.clientTherapyExamples.length).toBe(expectedMeasures.length);
        for (let i = 0; i < expectedMeasures.length; i++) {
          expect(plan.clientTherapyExamples[i].title).toBe(shortClientTherapyTitle(expectedMeasures[i]));
          expect(plan.clientTherapyExamples[i].playbook.steps[0]).toContain(expectedMeasures[i]);
        }
      });
    }
  }

  it('CP 7단계 — 과잉 완화 대책(lower)과 실천 주제 문구가 같다', () => {
    const plan = buildSelfHelpTherapyScalePlan(scaleStub('CP', 38));
    expect(plan.clientTherapyExamples[0]?.title).toContain('즉석 질책');
    expect(plan.summary).toContain('CP가 지나치면');
  });

  it('AC 과잉 — 방약무인·완고 주제에 AC 과잉 맞춤 설명이 있다', () => {
    const plan = buildSelfHelpTherapyScalePlan(scaleStub('AC', 38));
    const item = plan.clientTherapyExamples.find((e) => e.title.includes('방약무인'));
    expect(item?.playbook.topicSummary).toMatch(/AC가 높아|맞춤/);
    expect(item?.playbook.topicDetail).toMatch(/사과만 반복|자기비하/);
    expect(item?.playbook.purpose).toMatch(/사과를 더 하라는 뜻이 아니/);
  });

  it('AC 과잉 — 억압·독단 언어 줄이기 안내에 대체 말 예시가 있다', () => {
    const plan = buildSelfHelpTherapyScalePlan(scaleStub('AC', 38));
    const first = plan.clientTherapyExamples[0];
    expect(first?.title).toBe('AC 억압·독단 언어 줄이기');
    expect(first?.playbook.topicSummary.length).toBeGreaterThan(10);
    expect(first?.playbook.topicDetail.length).toBeGreaterThan(20);
    const purpose = first?.playbook.purpose ?? '';
    expect(purpose).toContain('「멋대로 해」 대신');
    expect(purpose).toContain('네 생각은 어때?');
    expect(purpose).toContain('「손해 본다」 대신');
    expect(purpose).toContain('장단점을 같이 정리해 보자');
  });
});