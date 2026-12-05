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
  purpose: string;
  examples: string;
  resultDetail: string;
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

const SCALE_PURPOSE: Record<ValidityScaleId, string> = {
  imc: is99
    ? '검사에 집중해 문항을 읽었는지, 누구나 겪는 일상 경험을 지나치게 부정하지 않았는지 보는 지표입니다.'
    : '지시문을 따랐는지 봐, 무성의·끝까지 읽지 않은 응답을 걸러냅니다.',
  lie: is99
    ? '나를 지나치게 좋은 사람처럼 보이려 하거나, 흔한 짜증·게으름·서운함까지 「전혀 없다」고 한 경향을 봅니다.'
    : '사회적으로 바람직한 모습만 드러내려 한 정도를 봅니다.',
  infreq: is99
    ? '감정이 거의 없거나 실수가 전혀 없다는 식, 현실과 동떨어진 진술에 동의했는지 봅니다.'
    : '매우 드물거나 과장된 반응을 골랐는지 봅니다.',
  vrin: '서로 반대되는 성격·태도 문항에 동시에 「매우 그렇다」고 답했는지 봐, 답의 일관성을 확인합니다.',
};

const SCALE_EXAMPLES: Record<ValidityScaleId, string> = {
  imc: is99
    ? '잘 응답한 예: 피곤해도 「일을 마치면 마음이 편해진다」「칭찬을 들으면 힘난다」처럼 흔한 경험에 보통 이상 동의. 주의 예: 같은 유형을 「거의 그렇지 않다」로만 반복해, 읽지 않고 부정한 것처럼 보일 때.'
    : '잘 응답한 예: 지시한 보기를 정확히 선택. 주의 예: 지시와 다른 보기를 고르거나 무작위로 고른 것처럼 보일 때.',
  lie: is99
    ? '자연스러운 예: 「잠깐 부러울 때가 있다」「가끔 서운하다」에 솔직히 동의. 주의 예: 「한 번도 부러운 적 없다」「서운함을 느낀 적 거의 없다」처럼 평범한 감정까지 전부 부인할 때.'
    : '자연스러운 예: 약간의 불편·짜증을 인정. 주의 예: 항상 침착하고 완벽한 사람처럼만 답할 때.',
  infreq: is99
    ? '자연스러운 예: 기쁨·분노를 경험한 적이 있다, 가끔 실수한다고 인정. 주의 예: 「깊은 기쁨·분노를 거의 느껴본 적 없다」「작은 실수가 거의 없다」처럼 지나치게 완벽한 삶만 고를 때.'
    : '자연스러운 예: 보통 범위의 경험 진술. 주의 예: 극단적으로 드문 신체·경험만 강하게 인정할 때.',
  vrin:
    '일관된 예: 자기 가치를 높게 보면서 동시에 무가치하다고 강하게 말하지 않음. 주의 예: 「나는 가치 있다」와 「나는 쓸모없다」를 둘 다 매우 그렇다고 하거나, 차분함과 충동을 동시에 매우 그렇다고 할 때.',
};

function imcResultDetail(validity: EgoOkValidityProfile): string {
  const { failCount, status, itemNos } = validity.imc;
  const n = itemNos.length;
  if (status === 'normal') {
    return `이번 검사 — 주의 신호 **0 / ${n}**: 일상적·현실적 경험에 무리 없이 답한 것으로 보입니다. 집중해서 응답한 패턴에 가깝습니다.`;
  }
  if (status === 'caution') {
    return `이번 검사 — 주의 신호 **${failCount} / ${n}**: 흔한 경험을 지나치게 부정한 응답이 ${failCount}곳 있습니다. 피곤·급함·무성의로 문항을 대충 부정했을 가능성을 의심합니다.`;
  }
  return `이번 검사 — 주의 신호 **${failCount} / ${n}**: 기준을 넘는 부정 응답이 ${failCount}곳으로, 검사 집중도가 낮았을 가능성이 큽니다. 재검사 후 해석하는 것이 좋습니다.`;
}

function lieResultDetail(validity: EgoOkValidityProfile): string {
  const { raw, max, status } = validity.lie;
  if (is99) {
    if (status === 'normal') {
      return `이번 검사 — 포장 신호 **${raw} / ${max}** (평범한 불편·짜증을 「거의 없다」고 한 곳 ${raw}곳): 솔직한 범위로 보이며, 자신을 과도하게 미화했다고 보기 어렵습니다.`;
    }
    return `이번 검사 — 포장 신호 **${raw} / ${max}**: 흔한 감정·경험을 없다고 한 응답이 ${raw}곳 있어, 나를 좋게 보이려 한 패턴이 의심됩니다. 성격 점수는 조건부로 해석합니다.`;
  }
  if (status === 'normal') {
    return `이번 검사 — 바람직성 점수 **${raw} / ${max}**: 사회적 포장이 두드러지지 않습니다.`;
  }
  if (status === 'caution') {
    return `이번 검사 — 바람직성 점수 **${raw} / ${max}**: 다소 높은 편으로, 평가 상황에서 자신을 좋게 그렸을 수 있습니다.`;
  }
  return `이번 검사 — 바람직성 점수 **${raw} / ${max}**: 지나치게 높아, 응답 신뢰도를 낮춥니다.`;
}

function infreqResultDetail(validity: EgoOkValidityProfile): string {
  const { raw, max, status } = validity.infreq;
  if (is99) {
    if (status === 'normal') {
      return `이번 검사 — 비현실·과장 동의 **${raw} / ${max}**: 지나친 완벽·비현실 진술이 ${raw}곳으로, 일반적인 범위로 보입니다.`;
    }
    if (status === 'caution') {
      return `이번 검사 — 비현실·과장 동의 **${raw} / ${max}**: 비현실적·과장된 진술에 동의한 곳이 ${raw}곳 있어, 무작위·과장 응답 여부를 함께 살펴볼 필요가 있습니다.`;
    }
    return `이번 검사 — 비현실·과장 동의 **${raw} / ${max}**: 기준을 넘는 동의가 ${raw}곳으로, 응답이 실제와 크게 다를 수 있습니다. 상담·재검사를 권합니다.`;
  }
  if (status === 'normal') {
    return `이번 검사 — 비전형 점수 **${raw} / ${max}**: 특이 반응이 두드러지지 않습니다.`;
  }
  if (status === 'caution') {
    return `이번 검사 — 비전형 점수 **${raw} / ${max}**: 다소 높아, 일부 과장·무작위 가능성을 점검합니다.`;
  }
  return `이번 검사 — 비전형 점수 **${raw} / ${max}**: 높아 응답 타당도를 크게 훼손할 수 있습니다.`;
}

function vrinResultDetail(validity: EgoOkValidityProfile): string {
  const { mismatchPairs, maxPairs, status, mismatchThemes } = validity.vrin;
  const themeText =
    mismatchThemes && mismatchThemes.length > 0
      ? ` 불일치 주제: ${mismatchThemes.map((t) => `「${t}」`).join(', ')}.`
      : '';
  if (status === 'normal') {
    return `이번 검사 — 대립 쌍 불일치 **0 / ${maxPairs}**: 반대 성향을 동시에 강하게 인정한 쌍이 없어, 답이 서로 크게 모순되지 않습니다.`;
  }
  if (status === 'caution') {
    return `이번 검사 — 대립 쌍 불일치 **${mismatchPairs} / ${maxPairs}**: 서로 맞지 않는 답을 함께 고른 패턴이 ${mismatchPairs}쌍 있습니다.${themeText} 컨디션·속도를 점검하며 조건부 해석합니다.`;
  }
  return `이번 검사 — 대립 쌍 불일치 **${mismatchPairs} / ${maxPairs}**: 모순된 강한 동의가 ${mismatchPairs}쌍으로 많습니다.${themeText} 이번 프로파일 전반의 신뢰를 낮춥니다.`;
}

const RESULT_DETAIL: Record<ValidityScaleId, (v: EgoOkValidityProfile) => string> = {
  imc: imcResultDetail,
  lie: lieResultDetail,
  infreq: infreqResultDetail,
  vrin: vrinResultDetail,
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
      purpose: SCALE_PURPOSE[id],
      examples: SCALE_EXAMPLES[id],
      resultDetail: RESULT_DETAIL[id](validity),
    };
  });
}

/** 차트용 — 상태만 반영 (점수 미표시) */
export function validityStatusChartValue(status: ValidityScaleStatus): number {
  if (status === 'normal') return 100;
  if (status === 'caution') return 55;
  return 20;
}
