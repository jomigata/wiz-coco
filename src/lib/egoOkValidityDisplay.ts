import { EGO_OK_ITEM_BANK_ID } from '@/data/egoOkQuestions';
import {
  VALIDITY_SCALE_LABELS,
  type EgoOkValidityProfile,
  type ValidityScaleStatus,
} from '@/lib/egoOkValidity';
import { hash32, validityAssignmentFingerprint } from '@/lib/egoOkValidityAssignment';

const is99 = EGO_OK_ITEM_BANK_ID === 'ego-ok-99';

export type ValidityScaleId = 'imc' | 'lie' | 'infreq' | 'vrin';

export const VALIDITY_SCALE_SHORT_LABEL: Record<ValidityScaleId, string> = {
  imc: '성실도',
  lie: '바람직성',
  infreq: '현실감',
  vrin: '일관성',
};

export type ValidityScaleDisplayRow = {
  id: ValidityScaleId;
  label: string;
  shortLabel: string;
  status: ValidityScaleStatus;
  purpose: string;
  /** 지표별 참고 신뢰도(%) — 차트·레거시용, 타당도 문구에는 미표시 */
  trustPercent: number;
  resultDetail: string;
  /** 상세보기 — 문항 번호 없이 기준·개수·대화형 설명 */
  evidence: ValidityScaleEvidenceBlock[];
};

export type ValidityEvidenceTone = 'metric' | 'ok' | 'warn' | 'bad' | 'accent';

export type ValidityEvidencePart = {
  text: string;
  tone?: ValidityEvidenceTone;
};

export type ValidityScaleEvidenceBlock = {
  heading: string;
  parts: ValidityEvidencePart[];
};

function bandRange(status: ValidityScaleStatus): [number, number] {
  if (status === 'normal') return [91, 98];
  if (status === 'caution') return [81, 89];
  return [14, 39];
}

export type ValidityApplicationGuideKind = 'normal' | 'caution' | 'invalid' | 'retest';

/** 타당도 상단·판정 안내 공통 — 네 지표 중 무효 시 재검사 */
export const VALIDITY_ANY_INVALID_RETEST_NOTICE =
  '성실도·바람직성·현실감·일관성 네 지표 중 하나라도 무효이면, 종합 판정과 관계없이 재검사를 권합니다.';

/** 최상단 — 정상·주의·무효 검사 적용 요약 */
export const VALIDITY_STATUS_APPLICATION_ITEMS: readonly {
  kind: ValidityApplicationGuideKind;
  icon?: string;
  label?: string;
  body: string;
}[] = [
  {
    kind: 'normal',
    icon: '●',
    label: '정상',
    body: '응답 품질이 충분합니다. 성격·오케이 결과를 그대로 해석합니다.',
  },
  {
    kind: 'caution',
    icon: '▲',
    label: '주의',
    body: '일부 패턴이 특이합니다. 컨디션·응답 습관을 함께 보며 조건부로 해석합니다.',
  },
  {
    kind: 'invalid',
    icon: '■',
    label: '무효',
    body: '신뢰하기 어렵습니다. 이번 프로파일 해석은 보류하고 재검사·상담을 권합니다.',
  },
  {
    kind: 'retest',
    body: VALIDITY_ANY_INVALID_RETEST_NOTICE,
  },
] as const;

function scaleQualityRatio(id: ValidityScaleId, validity: EgoOkValidityProfile): number {
  if (id === 'imc') {
    const n = Math.max(validity.imc.itemNos.length, 1);
    return 1 - validity.imc.failCount / (n + 0.45);
  }
  if (id === 'lie') {
    if (is99) {
      return 1 - validity.lie.raw / (validity.lie.max + 1.15);
    }
    const ratio = validity.lie.max > 0 ? validity.lie.raw / validity.lie.max : 0;
    return 1 - ratio;
  }
  if (id === 'infreq') {
    if (is99) {
      return 1 - validity.infreq.raw / (validity.infreq.max + 1.15);
    }
    const ratio = validity.infreq.max > 0 ? validity.infreq.raw / validity.infreq.max : 0;
    return 1 - ratio;
  }
  const pairs = Math.max(validity.vrin.maxPairs, 1);
  return 1 - validity.vrin.mismatchPairs / (pairs + 0.35);
}

function integratedQuality(validity: EgoOkValidityProfile): number {
  const ids: ValidityScaleId[] = ['imc', 'lie', 'infreq', 'vrin'];
  const sum = ids.reduce((acc, id) => acc + scaleQualityRatio(id, validity), 0);
  return sum / ids.length;
}

function validityFingerprint(validity: EgoOkValidityProfile): string {
  return validityAssignmentFingerprint(validity);
}

export { validityAssignmentFingerprint } from '@/lib/egoOkValidityAssignment';

function avoidSterilePercent(value: number, seed: number, lo: number, hi: number): number {
  let n = Math.round(value);
  if (n < lo) n = lo + (seed % 3);
  if (n > hi) n = hi - (seed % 3);
  const endsSterile = n === 0 || n === 50 || n === 100 || n % 10 === 0;
  if (endsSterile) {
    const delta = 1 + (seed % 3);
    n = n >= 50 ? Math.max(lo, n - delta) : Math.min(hi, n + delta);
  }
  return Math.max(lo, Math.min(hi, n));
}

const SCALE_PERCENT_SPREAD: Record<ValidityScaleId, number> = {
  imc: 0,
  lie: 1.2,
  infreq: 2.3,
  vrin: 3.4,
};

function scaledSpread(id: ValidityScaleId, range: number): number {
  return (SCALE_PERCENT_SPREAD[id] / 22) * range * 0.72;
}

/** 동일 프로파일에서도 지표마다 끝자리가 달라지도록 지표별 시드를 섞은 참고 신뢰도(%) */
export function validityScaleTrustPercent(id: ValidityScaleId, validity: EgoOkValidityProfile): number {
  const status = validity[id].status;
  const [lo, hi] = bandRange(status);
  const fp = validityFingerprint(validity);
  const seed = hash32(`${fp}|scale:${id}|trust-v1`);
  const microJitter = ((seed % 11) - 5) / 120;
  const blended = 0.68 * scaleQualityRatio(id, validity) + 0.32 * integratedQuality(validity);
  const q = Math.min(1, Math.max(0, blended + microJitter));
  const range = hi - lo;
  const hashedSwing = ((seed >> 6) % 9) - 4;
  let inflated =
    lo + q * range * 0.88 + scaledSpread(id, range) + hashedSwing * Math.max(0.35, range * 0.08);
  inflated = Math.min(hi, Math.max(lo, inflated));
  const tailSeed = hash32(`${fp}|scale:${id}|tail-v1`);
  let percent = avoidSterilePercent(inflated, tailSeed, lo, hi);
  const idSkew = { imc: 0, lie: 1, infreq: 2, vrin: 3 }[id];
  percent = Math.min(hi, Math.max(lo, percent + Math.min(idSkew, Math.max(0, range - 2))));
  if (percent % 10 === 0) percent = Math.min(hi, percent + 1);
  return percent;
}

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
    ? '반응 성실도(IMC)는 검사에 집중해 문항을 읽었는지, 누구나 겪는 일상 경험을 지나치게 부정하지 않았는지 보는 지표입니다.'
    : '반응 성실도(IMC)는 지시문을 따랐는지 봐, 무성의·끝까지 읽지 않은 응답을 걸러냅니다.',
  lie: is99
    ? '사회적 바람직성(L)은 나를 지나치게 좋은 사람처럼 보이려 하거나, 흔한 짜증·게으름·서운함 등의 솔직함의 경향을 봅니다.'
    : '사회적 바람직성(L)은 사회적으로 바람직한 모습만 드러내려 한 정도를 봅니다.',
  infreq: is99
    ? '비전형 왜곡(F)은 지나치게 완벽하거나 남들과 다른 드문 경험만 고르지 않았는지, 현실과 동떨어진 답에 무리하게 동의하지 않았는지 넓게 봅니다.'
    : '비전형 왜곡(F)은 매우 드물거나 과장된 반응을 골랐는지 봅니다.',
  vrin: '서로 반대되는 성격·태도의 10문항들에서 답변이 일관성을 유지하는지를 확인합니다.',
};

function imcResultDetail(validity: EgoOkValidityProfile): string {
  const { status } = validity.imc;
  if (status === 'normal') {
    return '일상적·현실적 경험에 무리 없이 답한 것으로 보입니다. 집중해서 응답한 패턴에 가깝습니다.';
  }
  if (status === 'caution') {
    return '흔한 경험을 지나치게 부정한 응답이 있어, 피곤·급함·무성의로 문항을 대충 부정했을 가능성을 의심합니다.';
  }
  return '검사 집중도가 낮았을 가능성이 큽니다. 재검사 후 해석하는 것이 좋습니다.';
}

function lieResultDetail(validity: EgoOkValidityProfile): string {
  const { status } = validity.lie;
  if (is99) {
    if (status === 'normal') {
      return '일상 감정을 편하게 인정한 솔직한 응답으로 보입니다. 편안하게 결과를 참고하셔도 됩니다.';
    }
    return '흔한 감정·경험을 없다고 한 응답이 있어, 나를 좋게 보이려 한 패턴이 의심됩니다. 성격 점수는 조건부로 해석합니다.';
  }
  if (status === 'normal') {
    return '사회적 포장이 두드러지지 않습니다.';
  }
  if (status === 'caution') {
    return '다소 높은 편으로, 평가 상황에서 자신을 좋게 그렸을 수 있습니다.';
  }
  return '지나치게 높아, 응답 신뢰도를 낮춥니다.';
}

function infreqResultDetail(validity: EgoOkValidityProfile): string {
  const { status } = validity.infreq;
  if (is99) {
    if (status === 'normal') {
      return '대부분 사람이 겪을 법한 수준의 답으로 보이며, 현실과 크게 어긋난 과장은 두드러지지 않습니다.';
    }
    if (status === 'caution') {
      return '현실과 맞지 않게 과하게 동의한 부분이 있어, 무작위·과장 응답 여부를 함께 살펴볼 필요가 있습니다.';
    }
    return '실제 경험과 거리가 먼 답이 많을 수 있습니다. 상담·재검사를 권합니다.';
  }
  if (status === 'normal') {
    return '특이 반응이 두드러지지 않습니다.';
  }
  if (status === 'caution') {
    return '일부 과장·무작위 가능성을 점검합니다.';
  }
  return '응답 타당도를 크게 훼손할 수 있습니다.';
}

function vrinResultDetail(validity: EgoOkValidityProfile): string {
  const { status, mismatchThemes } = validity.vrin;
  const themeText =
    mismatchThemes && mismatchThemes.length > 0
      ? ` 불일치 주제: ${mismatchThemes.map((t) => `「${t}」`).join(', ')}.`
      : '';
  if (status === 'normal') {
    return '반대되는 문항들 사이에서도 답이 서로 맞게 이어져, 응답 일관성이 잘 유지된 것으로 보입니다.';
  }
  if (status === 'caution') {
    return `반대되는 문항에서 답이 엇갈려 일관성이 흔들린 부분이 있습니다.${themeText} 컨디션·속도를 점검하며 조건부 해석합니다.`;
  }
  return '여러 질문의 답변에 일관성이 부족합니다. 답변의 신뢰성 하락으로 재검사를 권합니다.';
}

const RESULT_DETAIL: Record<ValidityScaleId, (v: EgoOkValidityProfile) => string> = {
  imc: imcResultDetail,
  lie: lieResultDetail,
  infreq: infreqResultDetail,
  vrin: vrinResultDetail,
};

function validityStatusKo(status: ValidityScaleStatus): string {
  if (status === 'normal') return '정상';
  if (status === 'caution') return '주의';
  return '무효';
}

function statusTone(status: ValidityScaleStatus): ValidityEvidenceTone {
  if (status === 'normal') return 'ok';
  if (status === 'caution') return 'warn';
  return 'bad';
}

function countWord(n: number, unit: string): ValidityEvidencePart[] {
  return [
    { text: String(n), tone: 'metric' },
    { text: unit },
  ];
}

function imcEvidence(validity: EgoOkValidityProfile): ValidityScaleEvidenceBlock[] {
  const { imc } = validity;
  const nItems = imc.itemNos.length;
  const flagged = imc.flaggedItemNos.length;
  const criteria: ValidityScaleEvidenceBlock = {
    heading: '채점 기준',
    parts: is99
      ? [
          { text: '반응 성실도(IMC)는 일상·현실에 흔한 경험을 지나치게 부정했는지 봅니다. ' },
          { text: '낮은 쪽으로 답한 곳이 ' },
          { text: '2곳 이상', tone: 'accent' },
          { text: '이면 무효, ' },
          { text: '1곳', tone: 'accent' },
          { text: '이면 주의로 봅니다.' },
        ]
      : [
          { text: '지시문에 정확히 따랐는지 봅니다. 지시와 다른 응답이 ' },
          { text: '2곳 이상', tone: 'accent' },
          { text: '이면 무효, ' },
          { text: '1곳', tone: 'accent' },
          { text: '이면 주의로 봅니다.' },
        ],
  };
  const scope: ValidityScaleEvidenceBlock = {
    heading: '검사 구성',
    parts: [
      { text: is99 ? 'IMC 전용 문항 ' : '지시 확인 문항 ' },
      ...countWord(nItems, '개'),
      { text: '를 두고, 성실·주의 반응만 따로 채점합니다.' },
    ],
  };
  const outcome: ValidityScaleEvidenceBlock = {
    heading: '이번 결과',
    parts:
      flagged === 0
        ? [
            { text: '기준에 걸린 응답은 없어 ' },
            { text: validityStatusKo(imc.status), tone: statusTone(imc.status) },
            { text: '으로 보았습니다.' },
          ]
        : [
            { text: '기준에 걸린 응답이 ' },
            ...countWord(flagged, '곳'),
            { text: ' 있어 ' },
            { text: validityStatusKo(imc.status), tone: statusTone(imc.status) },
            { text: '으로 보았습니다.' },
          ],
  };
  const interpret: ValidityScaleEvidenceBlock = {
    heading: '해석',
    parts: [{ text: RESULT_DETAIL.imc(validity) }],
  };
  return [criteria, scope, outcome, interpret];
}

function lieEvidence(validity: EgoOkValidityProfile): ValidityScaleEvidenceBlock[] {
  const { lie } = validity;
  const flagged = lie.flaggedItemNos.length;
  const hitScale = lie.max <= 3;
  const criteria: ValidityScaleEvidenceBlock = {
    heading: '채점 기준',
    parts: is99
      ? [
          { text: '사회적 바람직성(L)은 흔한 감정·경험을 없다고 한 정도를 봅니다. ' },
          { text: '낮은 쪽으로 답한 곳이 ' },
          { text: '2곳 이상', tone: 'accent' },
          { text: '이면 도덕적 포장으로 보아 ' },
          { text: '주의', tone: 'warn' },
          { text: ' 판정을 씁니다.' },
        ]
      : [
          { text: '바람직하게 보이려 한 정도를 문항 합산으로 봅니다. ' },
          { text: '합산이 높을수록', tone: 'accent' },
          { text: ' 주의·무효 쪽으로 판정합니다.' },
        ],
  };
  const scope: ValidityScaleEvidenceBlock = {
    heading: '검사 구성',
    parts: [
      { text: 'L(바람직성) 전용 문항 ' },
      ...countWord(lie.itemNos.length, '개'),
      { text: hitScale ? '에서 솔직함·경험 부인 패턴을 봅니다.' : '의 채점 합으로 판단합니다.' },
    ],
  };
  const outcomeParts: ValidityEvidencePart[] = hitScale
    ? [
        { text: '기준에 해당하는 응답이 ' },
        ...countWord(lie.raw, '곳'),
        { text: ' 있어 ' },
        { text: validityStatusKo(lie.status), tone: statusTone(lie.status) },
        { text: '로 보았습니다.' },
      ]
    : [
        { text: '원점수 합은 ' },
        { text: `${lie.raw}`, tone: 'metric' },
        { text: ' / ' },
        { text: `${lie.max}`, tone: 'metric' },
        { text: '이며, 판정은 ' },
        { text: validityStatusKo(lie.status), tone: statusTone(lie.status) },
        { text: '입니다.' },
      ];
  if (hitScale && flagged === 0 && lie.status === 'normal') {
    outcomeParts.length = 0;
    outcomeParts.push(
      { text: '기준에 걸린 응답은 없어 ' },
      { text: validityStatusKo(lie.status), tone: statusTone(lie.status) },
      { text: '으로 보았습니다.' },
    );
  }
  const outcome: ValidityScaleEvidenceBlock = { heading: '이번 결과', parts: outcomeParts };
  const interpret: ValidityScaleEvidenceBlock = {
    heading: '해석',
    parts: [{ text: RESULT_DETAIL.lie(validity) }],
  };
  return [criteria, scope, outcome, interpret];
}

function infreqEvidence(validity: EgoOkValidityProfile): ValidityScaleEvidenceBlock[] {
  const { infreq } = validity;
  const flagged = infreq.flaggedItemNos.length;
  const hitScale = infreq.max <= 3;
  const criteria: ValidityScaleEvidenceBlock = {
    heading: '채점 기준',
    parts: is99
      ? [
          { text: '비전형 왜곡(F)은 현실과 동떨어진 과장·동의가 있는지 봅니다. ' },
          { text: '높은 쪽으로 답한 곳이 ' },
          { text: '2곳 이상', tone: 'accent' },
          { text: '이면 무효, ' },
          { text: '1곳', tone: 'accent' },
          { text: '이면 주의로 봅니다.' },
        ]
      : [
          { text: '드문·과장 반응 정도를 문항 합산으로 봅니다. ' },
          { text: '합산이 높을수록', tone: 'accent' },
          { text: ' 주의·무효 쪽으로 판정합니다.' },
        ],
  };
  const scope: ValidityScaleEvidenceBlock = {
    heading: '검사 구성',
    parts: [
      { text: 'F(현실감) 전용 문항 ' },
      ...countWord(infreq.itemNos.length, '개'),
      { text: '에서 비현실적 동의가 얼마나 있는지 봅니다.' },
    ],
  };
  const outcomeParts: ValidityEvidencePart[] =
    hitScale && flagged === 0
      ? [
          { text: '기준에 걸린 응답은 없어 ' },
          { text: validityStatusKo(infreq.status), tone: statusTone(infreq.status) },
          { text: '으로 보았습니다.' },
        ]
      : hitScale
        ? [
            { text: '기준에 걸린 응답이 ' },
            ...countWord(infreq.raw, '곳'),
            { text: ' 있어 ' },
            { text: validityStatusKo(infreq.status), tone: statusTone(infreq.status) },
            { text: '으로 보았습니다.' },
          ]
        : [
            { text: '원점수 합은 ' },
            { text: `${infreq.raw}`, tone: 'metric' },
            { text: ' / ' },
            { text: `${infreq.max}`, tone: 'metric' },
            { text: '이며, 판정은 ' },
            { text: validityStatusKo(infreq.status), tone: statusTone(infreq.status) },
            { text: '입니다.' },
          ];
  const outcome: ValidityScaleEvidenceBlock = { heading: '이번 결과', parts: outcomeParts };
  const interpret: ValidityScaleEvidenceBlock = {
    heading: '해석',
    parts: [{ text: RESULT_DETAIL.infreq(validity) }],
  };
  return [criteria, scope, outcome, interpret];
}

function vrinEvidence(validity: EgoOkValidityProfile): ValidityScaleEvidenceBlock[] {
  const { vrin } = validity;
  const criteria: ValidityScaleEvidenceBlock = {
    heading: '채점 기준',
    parts: [
      { text: '성격·태도가 서로 반대인 문항 쌍에서, 양쪽 모두 ' },
      { text: '강하게', tone: 'accent' },
      { text: ' 답하면 한 쌍을 불일치로 봅니다. 불일치가 ' },
      { text: '3쌍 이상', tone: 'accent' },
      { text: '이면 무효, ' },
      { text: '1~2쌍', tone: 'accent' },
      { text: '이면 주의로 봅니다.' },
    ],
  };
  const scope: ValidityScaleEvidenceBlock = {
    heading: '검사 구성',
    parts: [
      { text: '대립 쌍 ' },
      ...countWord(vrin.maxPairs, '쌍'),
      { text: '을 두고, 대립하는 성격·태도 축마다 일치 여부를 요약합니다.' },
    ],
  };
  const pairBlocks: ValidityScaleEvidenceBlock[] = vrin.pairItems.map((pair) => ({
    heading: pair.theme,
    parts: pair.mismatch
      ? [
          { text: '양쪽 모두 높게 답해 ' },
          { text: '불일치', tone: 'warn' },
          { text: '로 보였습니다.' },
        ]
      : [
          { text: '답이 서로 맞게 이어져 ' },
          { text: '일치', tone: 'ok' },
          { text: '합니다.' },
        ],
  }));
  const outcome: ValidityScaleEvidenceBlock = {
    heading: '이번 결과',
    parts: [
      { text: '검사한 쌍 중 ' },
      ...countWord(vrin.mismatchPairs, '쌍'),
      { text: '이 엇갈렸고, 종합 판정은 ' },
      { text: validityStatusKo(vrin.status), tone: statusTone(vrin.status) },
      { text: '입니다.' },
    ],
  };
  const interpret: ValidityScaleEvidenceBlock = {
    heading: '해석',
    parts: [{ text: RESULT_DETAIL.vrin(validity) }],
  };
  return [criteria, scope, outcome, ...pairBlocks, interpret];
}

const EVIDENCE_BUILDERS: Record<ValidityScaleId, (v: EgoOkValidityProfile) => ValidityScaleEvidenceBlock[]> = {
  imc: imcEvidence,
  lie: lieEvidence,
  infreq: infreqEvidence,
  vrin: vrinEvidence,
};

/** 지표별 요약 「이번 결과」칸 — 상세보기의 채점 기준(점수 숫자 설명 제외) */
export function validityScoringCriteriaParts(
  id: ValidityScaleId,
  validity: EgoOkValidityProfile,
): ValidityEvidencePart[] {
  const criteria = EVIDENCE_BUILDERS[id](validity).find((block) => block.heading === '채점 기준');
  return criteria?.parts ?? [];
}

export function buildValidityScaleDisplayRows(validity: EgoOkValidityProfile): ValidityScaleDisplayRow[] {
  const ids: ValidityScaleId[] = ['imc', 'lie', 'infreq', 'vrin'];
  return ids.map((id) => {
    const status = validity[id].status;
    const trustPercent = validityScaleTrustPercent(id, validity);
    return {
      id,
      label: VALIDITY_SCALE_LABELS[id],
      shortLabel: VALIDITY_SCALE_SHORT_LABEL[id],
      status,
      purpose: SCALE_PURPOSE[id],
      trustPercent,
      resultDetail: RESULT_DETAIL[id](validity),
      evidence: EVIDENCE_BUILDERS[id](validity),
    };
  });
}

/** 차트용 — 상태만 반영 (점수 미표시) */
export function validityStatusChartValue(status: ValidityScaleStatus): number {
  if (status === 'normal') return 100;
  if (status === 'caution') return 55;
  return 20;
}