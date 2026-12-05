import { EGO_OK_ITEM_BANK_ID } from '@/data/egoOkQuestions';
import {
  VALIDITY_SCALE_LABELS,
  type EgoOkValidityProfile,
  type ValidityScaleStatus,
} from '@/lib/egoOkValidity';

const is99 = EGO_OK_ITEM_BANK_ID === 'ego-ok-99';

export type ValidityScaleId = 'imc' | 'lie' | 'infreq' | 'vrin';

export const VALIDITY_SCALE_SHORT_LABEL: Record<ValidityScaleId, string> = {
  imc: '성실도',
  lie: '바람직성',
  infreq: '비전형',
  vrin: '일관성',
};

export type ValidityScaleDisplayRow = {
  id: ValidityScaleId;
  label: string;
  shortLabel: string;
  status: ValidityScaleStatus;
  criteriaWhat: string;
  summary: string;
};

/** 종합 판정 — 내담자·상담사 공통 한 줄 설명 */
export function validityOverallBlurb(validity: EgoOkValidityProfile): string {
  if (validity.overall === 'normal') {
    return '응답은 신뢰할 수 있는 수준입니다. 아래 네 가지 품질 지표도 특이하지 않으므로, 성격·오케이 결과를 그대로 참고하면 됩니다.';
  }
  if (validity.overall === 'caution') {
    return '일부 품질 지표가 주의 구간입니다. 결과는 참고로 두고, 응답 당시 컨디션과 습관을 함께 점검하며 해석하세요.';
  }
  return '응답 일관성이 충분하지 않을 수 있습니다. 이번 프로파일 해석은 보류하고, 재검사나 상담을 권합니다.';
}

const SCALE_CRITERIA_WHAT: Record<ValidityScaleId, string> = {
  imc: is99
    ? '일상적으로 흔한 경험에 솔직히 답했는지 봅니다.'
    : '지시대로 답했는지 봐, 문항을 읽고 응답했는지 확인합니다.',
  lie: is99
    ? '나를 지나치게 좋게 보이려 하거나 흔한 불편함을 전혀 없다고 한 경향을 봅니다.'
    : '자신을 사회적으로 바람직하게 답한 정도를 봅니다.',
  infreq: is99
    ? '감정이 없거나 실수가 전혀 없다는 식의 과한 진술에 동의했는지 봅니다.'
    : '드물거나 과장된 반응을 골랐는지 봅니다.',
  vrin: '서로 반대 뜻의 문항에 동시에 강하게 동의했는지 봐, 답의 일관성을 확인합니다.',
};

const SCALE_SUMMARY: Record<ValidityScaleId, Record<ValidityScaleStatus, string>> = {
  imc: {
    normal: '집중해서 응답한 것으로 보입니다.',
    caution: '피곤하거나 급하게 답했을 수 있어, 여유 있을 때 다시 보는 것도 좋습니다.',
    invalid: '검사에 충분히 집중하지 못했을 가능성이 있어, 재검사를 권합니다.',
  },
  lie: {
    normal: '평소 모습을 무리 없이 솔직히 답한 편으로 보입니다.',
    caution: '나를 좋게 보이게 답한 부분이 있을 수 있습니다. 정답은 없으니 편하게 해석하면 됩니다.',
    invalid: '응답이 지나치게 방어적일 수 있어, 결과 해석에 주의가 필요합니다.',
  },
  infreq: {
    normal: '지나치게 과장된 답은 두드러지지 않습니다.',
    caution: '평소와 다른 답이 섞였을 수 있습니다. 부담 없이 상담에서 이야기해도 됩니다.',
    invalid: '응답이 실제와 다를 수 있어, 상담·재검사를 고려하는 것이 좋습니다.',
  },
  vrin: {
    normal: '답들이 서로 크게 어긋나지 않습니다.',
    caution: '비슷한 주제에 답이 엇갈린 부분이 있습니다. 천천히 다시 해보는 방법도 있습니다.',
    invalid: '답이 서로 맞지 않아, 이번 결과 전체를 신중히 보는 편이 좋습니다.',
  },
};

export function buildValidityScaleDisplayRows(validity: EgoOkValidityProfile): ValidityScaleDisplayRow[] {
  const ids: ValidityScaleId[] = ['imc', 'lie', 'infreq', 'vrin'];
  return ids.map((id) => {
    const status = validity[id].status;
    return {
      id,
      label: VALIDITY_SCALE_LABELS[id],
      shortLabel: VALIDITY_SCALE_SHORT_LABEL[id],
      status,
      criteriaWhat: SCALE_CRITERIA_WHAT[id],
      summary: SCALE_SUMMARY[id][status],
    };
  });
}

/** 차트용 — 상태만 반영 (점수 미표시) */
export function validityStatusChartValue(status: ValidityScaleStatus): number {
  if (status === 'normal') return 100;
  if (status === 'caution') return 55;
  return 20;
}