import { describe, expect, it } from 'vitest';
import type { EgoOkScaleScore, EgoScaleId } from './egoOkScoring';
import { isPlus243RecommendedStage, type Plus243Stage } from './egogram243Plus';
import {
  buildManualNineStageInsight,
  buildSelfHelpTherapyScalePlan,
  resolveManualInsightRole,
} from './egogramManualNineStage';
import { RECOMMENDED_CLIENT_THERAPY_EXAMPLES } from './egoOkSelfHelpTherapyRecommended';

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

function shortClientTherapyTitle(line: string): string {
  const t = line.replace(/^•\s*/, '').trim();
  const first = (t.split(/[.。!]/)[0] ?? t).trim();
  if (first.length <= 40) return first;
  return `${first.slice(0, 38)}…`;
}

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
});