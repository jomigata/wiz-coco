import { EGO_OK_ITEM_BANK_ID } from '@/data/egoOkQuestions';
import { EGO_OK_VALIDITY_BANDS_99 } from '@/lib/egoOkLikertInterpretation';
import {
  VALIDITY_SCALE_LABELS,
  type EgoOkValidityProfile,
  type ValidityScaleStatus,
  type ValidityTraffic,
} from '@/lib/egoOkValidity';

const is99 = EGO_OK_ITEM_BANK_ID === 'ego-ok-99';

export type ValidityScaleId = 'imc' | 'lie' | 'infreq' | 'vrin';

export type ValidityScaleDisplayRow = {
  id: ValidityScaleId;
  label: string;
  status: ValidityScaleStatus;
  resultLine: string;
  criteriaWhat: string;
  criteriaBands: string[];
  clientNote: string;
  counselorNote: string;
};

export function validityOverallClientSummary(overall: ValidityTraffic): string {
  if (overall === 'normal') {
    return '이번 응답은 결과를 참고하셔도 무방한 수준입니다. 아래는 검사 품질을 나눠 본 요약입니다.';
  }
  if (overall === 'caution') {
    return '일부 응답 습관이 특이하게 보일 수 있습니다. 결과는 「참고」로 두고, 상담사와 함께 이해하시면 좋습니다.';
  }
  return '응답이 충분히 일관되지 않을 수 있어, 지금 점수보다 다시 검사하거나 상담에서 함께 살펴보는 것을 권합니다.';
}

const SCALE_CRITERIA_WHAT: Record<ValidityScaleId, string> = {
  imc: is99
    ? '일상적으로 누구나 겪을 수 있는 경험에 얼마나 솔직히 답했는지 봅니다.'
    : '지시대로 답했는지 봐, 문항을 읽고 응답했는지 확인합니다.',
  lie: is99
    ? '나를 지나치게 좋게 보이려 하거나, 흔한 짜증·게으름·섭섭함을 전혀 없다고 한 경향을 봅니다.'
    : '자신을 사회적으로 바람직하게 보이게 답한 정도를 봅니다.',
  infreq: is99
    ? '감정이 없거나 실수가 전혀 없다는 식의, 지나치게 이상한 진술에 동의했는지 봅니다.'
    : '드문·과장된 반응을 골랐는지 봅니다.',
  vrin: '서로 반대 뜻의 문항에 동시에 강하게 동의했는지 봐, 답의 일관성을 확인합니다.',
};

const CRITERIA_BANDS: Record<ValidityScaleId, string[]> = {
  imc: is99 ? [...EGO_OK_VALIDITY_BANDS_99.imc] : ['정상: 지정 응답 모두 충족', '주의: 1곳 실패', '무효: 2곳 이상 실패'],
  lie: is99 ? [...EGO_OK_VALIDITY_BANDS_99.lie] : ['정상: 5점 이하', '주의: 6–7점', '무효: 8점 이상'],
  infreq: is99 ? [...EGO_OK_VALIDITY_BANDS_99.infreq] : ['정상: 3점 이하', '주의: 4–5점', '무효: 6점 이상'],
  vrin: ['정상: 불일치 없음', '주의: 불일치 1쌍', '무효: 불일치 2쌍 이상'],
};

function clientNoteFor(scale: ValidityScaleId, status: ValidityScaleStatus): string {
  if (status === 'normal') {
    if (scale === 'imc') return '집중해서 답하신 것으로 보입니다.';
    if (scale === 'lie') return '평소 모습을 솔직히 답하신 편으로 보입니다.';
    if (scale === 'infreq') return '지나치게 과장된 답은 두드러지지 않습니다.';
    return '답들이 서로 크게 어긋나지 않습니다.';
  }
  if (status === 'caution') {
    if (scale === 'imc') return '피곤하거나 급하게 답했을 수 있습니다. 여유 있을 때 다시 해보셔도 됩니다.';
    if (scale === 'lie') return '나를 좋게 보이게 답한 부분이 있을 수 있습니다. 정답은 없습니다.';
    if (scale === 'infreq') return '평소와 다른 답이 섞였을 수 있습니다. 부담 없이 상담에서 이야기해도 됩니다.';
    return '비슷한 주제에 답이 어긋난 부분이 있습니다. 천천히 다시 해보는 것도 방법입니다.';
  }
  if (scale === 'imc') return '검사에 충분히 집중하지 못했을 가능성이 큽니다. 다시 검사하는 것을 권합니다.';
  if (scale === 'lie') return '결과 해석에 주의가 필요합니다. 상담사와 함께 보시는 것이 좋습니다.';
  if (scale === 'infreq') return '응답이 실제와 다를 수 있습니다. 상담·재검사를 고려해 주세요.';
  return '답이 서로 맞지 않아, 이번 결과 전체를 보류하는 편이 좋습니다.';
}

function counselorNoteFor(
  scale: ValidityScaleId,
  status: ValidityScaleStatus,
  validity: EgoOkValidityProfile,
): string {
  const note = validity.counselorNotes.find((n) => n.label === VALIDITY_SCALE_LABELS[scale])?.body;
  if (note) return note;
  if (status === 'normal') return '특별한 조치 없이 프로파일을 해석합니다.';
  if (status === 'caution') return '컨디션·동기를 확인하고 조건부 해석합니다.';
  return '프로파일 해석을 보류하고 재검사·면담을 권합니다.';
}

function resultLineFor(id: ValidityScaleId, validity: EgoOkValidityProfile): string {
  const v = validity[id];
  if (id === 'imc') {
    const imc = validity.imc;
    return is99
      ? `주의 신호 ${imc.failCount} / ${imc.itemNos.length} (기준 이하 응답)`
      : `지시 응답 실패 ${imc.failCount} / 2`;
  }
  if (id === 'vrin') {
    const vr = validity.vrin;
    return `불일치 ${vr.mismatchPairs} / ${vr.maxPairs} 쌍`;
  }
  const block = v as { raw: number; max: number };
  if (is99 && (id === 'lie' || id === 'infreq')) {
    const tag = id === 'lie' ? '기준 이하' : '기준 이상';
    return `해당 반응 ${block.raw} / ${block.max} (${tag})`;
  }
  return `지표 ${block.raw} / ${block.max}`;
}

export function buildValidityScaleDisplayRows(validity: EgoOkValidityProfile): ValidityScaleDisplayRow[] {
  const ids: ValidityScaleId[] = ['imc', 'lie', 'infreq', 'vrin'];
  return ids.map((id) => {
    const status = validity[id].status;
    return {
      id,
      label: VALIDITY_SCALE_LABELS[id],
      status,
      resultLine: resultLineFor(id, validity),
      criteriaWhat: SCALE_CRITERIA_WHAT[id],
      criteriaBands: CRITERIA_BANDS[id],
      clientNote: clientNoteFor(id, status),
      counselorNote: counselorNoteFor(id, status, validity),
    };
  });
}