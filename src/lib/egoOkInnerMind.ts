import type { EgoOkReport, EgoOkScaleScore, EgoScaleId, OkScaleId } from '@/lib/egoOkScoring';

export type InnerMindPair = {
  egoId: EgoOkScaleScore['id'];
  okId: OkScaleId;
  egoShort: string;
  okShort: string;
  egoScore: number;
  okScore: number;
  /** 속(오케이) − 겉(이고) — 예: (U−)−CP */
  okMinusEgo: number;
  summary: string;
  caution: string;
};

const PAIRS: { egoId: EgoOkScaleScore['id']; okId: OkScaleId; egoShort: string; okShort: string }[] = [
  { egoId: 'CP', okId: 'U-', egoShort: 'CP', okShort: 'U−' },
  { egoId: 'NP', okId: 'U+', egoShort: 'NP', okShort: 'U+' },
  { egoId: 'FC', okId: 'I+', egoShort: 'FC', okShort: 'I+' },
  { egoId: 'AC', okId: 'I-', egoShort: 'AC', okShort: 'I−' },
];

/** @deprecated 점수 차이 임계 — 차트 레거시. 해석·UI는 gapPct 규칙만 사용 */
export const INNER_MIND_ALIGNED_MAX = 4;
export const INNER_MIND_NOTABLE_MIN = 5;

/**
 * 이고·오케이 척도 합(10~50) — 차이% 에너지 가중 기준점
 * @see docs/internal-materials/ego-ok/inner-mind-applied-pct-ko.md
 */
export const INNER_MIND_SCORE_MIN = 10;
export const INNER_MIND_SCORE_MAX = 50;
export const INNER_MIND_MEAN_ENERGY_MID =
  (INNER_MIND_SCORE_MIN + INNER_MIND_SCORE_MAX) / 2;
export const INNER_MIND_MEAN_ENERGY_SPREAD = INNER_MIND_SCORE_MAX - INNER_MIND_SCORE_MIN;

/** 속마음 분석 주 구간 — 차이%(가중 평균 에너지 기준) */
export const INNER_MIND_GAP_PCT_ALIGNED_MAX = 5;
export const INNER_MIND_GAP_PCT_MILD_MIN = 6;
export const INNER_MIND_GAP_PCT_MILD_MAX = 10;
export const INNER_MIND_GAP_PCT_NOTICE_MIN = 11;
export const INNER_MIND_GAP_PCT_NOTICE_MAX = 17;
export const INNER_MIND_GAP_PCT_URGENT_MIN = 18;

export type InnerMindGapBand = 'aligned' | 'mild' | 'notice' | 'urgent';

/** 속마음 차이% 구간 판정 — UI·문안 공통 */
export const INNER_MIND_GAP_BAND_LABEL: Record<InnerMindGapBand, string> = {
  aligned: '동일수준',
  mild: '조금주의',
  notice: '주의 요함',
  urgent: '강한 불일치',
};

export type InnerMindGapPctRule = {
  band: InnerMindGapBand;
  label: string;
  rangeLabel: string;
  counselHint: string;
};

export const INNER_MIND_GAP_PCT_RULES: readonly InnerMindGapPctRule[] = [
  {
    band: 'aligned',
    label: INNER_MIND_GAP_BAND_LABEL.aligned,
    rangeLabel: `0~${INNER_MIND_GAP_PCT_ALIGNED_MAX}%`,
    counselHint: '잘 맞는다고 알리고, 유지용으로 이번 주 한 가지 적기',
  },
  {
    band: 'mild',
    label: INNER_MIND_GAP_BAND_LABEL.mild,
    rangeLabel: `${INNER_MIND_GAP_PCT_MILD_MIN}~${INNER_MIND_GAP_PCT_MILD_MAX}%`,
    counselHint: '가벼운 겉맞춤인지 짧게 확인하기',
  },
  {
    band: 'notice',
    label: INNER_MIND_GAP_BAND_LABEL.notice,
    rangeLabel: `${INNER_MIND_GAP_PCT_NOTICE_MIN}~${INNER_MIND_GAP_PCT_NOTICE_MAX}%`,
    counselHint: '역할 부담·겉맞춤을 상담 주제로',
  },
  {
    band: 'urgent',
    label: INNER_MIND_GAP_BAND_LABEL.urgent,
    rangeLabel: `${INNER_MIND_GAP_PCT_URGENT_MIN}% 이상`,
    counselHint: '우선 상담하고 표현 강도 낮추기',
  },
];

/** 그래프·표의 +/− 기호 뜻 — 해석 기준 카드 */
export const INNER_MIND_SIGN_LEGEND: readonly {
  sign: '+' | '−';
  headline: string;
  detail: string;
}[] = [
  {
    sign: '+',
    headline: '속마음(에너지)가 더 큼',
    detail: '속마음 에너지가 더 클 때 차이% 앞에 +가 붙습니다.',
  },
  {
    sign: '−',
    headline: '겉모습(에너지)가 더 큼',
    detail: '겉모습 에너지가 더 클 때 차이% 앞에 −가 붙습니다.',
  },
];

/**
 * 차이% 표기 — 속(오케이)이 크면 +, 겉(이고)이 크면 − (숫자는 크기만)
 */
export function formatInnerMindGapPct(okMinusEgo: number, gapPct: number): string {
  if (gapPct === 0 || okMinusEgo === 0) return `${gapPct}%`;
  if (okMinusEgo > 0) return `+${gapPct}%`;
  return `-${gapPct}%`;
}

/** UI용 — 부호와 숫자 분리 (+ 속↑, − 겉↑) */
export function splitInnerMindGapPct(
  okMinusEgo: number,
  gapPct: number,
): { sign: '+' | '−' | null; gapPct: number } {
  if (gapPct === 0 || okMinusEgo === 0) return { sign: null, gapPct };
  if (okMinusEgo > 0) return { sign: '+', gapPct };
  return { sign: '−', gapPct };
}

/** 차이% 방향 부호 — + 주황, − 파랑 (Tailwind) */
export const INNER_MIND_GAP_SIGN_CLASS = {
  plus: {
    onLight: 'text-orange-600',
    onDark: 'text-orange-400',
  },
  minus: {
    onLight: 'text-sky-700',
    onDark: 'text-sky-400',
  },
} as const;

/** 속(오케이)−겉(이고) 차이 — 0 이상 주황, 0 미만 하늘 (막대 채움) */
export function innerMindGapBarFillClass(okMinusEgo: number): string {
  return okMinusEgo >= 0 ? 'bg-orange-500' : 'bg-sky-500';
}

export function innerMindGapValueTextClass(
  okMinusEgo: number,
  tone: keyof typeof INNER_MIND_GAP_SIGN_CLASS.plus = 'onLight',
): string {
  if (okMinusEgo === 0) return tone === 'onLight' ? 'text-slate-700' : 'text-slate-300';
  if (tone === 'onLight') {
    return okMinusEgo > 0 ? 'text-orange-500' : 'text-sky-500';
  }
  return okMinusEgo > 0
    ? INNER_MIND_GAP_SIGN_CLASS.plus[tone]
    : INNER_MIND_GAP_SIGN_CLASS.minus[tone];
}

/** 해석 기준 — 차이 % 구간 숫자(4칸 공통) */
export const INNER_MIND_CRITERIA_PCT_RANGE_CLASS = 'text-slate-300';

export type InnerMindAppliedGapBreakdown = {
  /** 상담·구간 판정에 쓰는 차이% (0~100) */
  appliedPct: number;
  /** (겉+속)/2 */
  meanEnergy: number;
  /** |속−겉|/평균×100 (가중 전) */
  rawVsMeanPct: number;
  /** 에너지 수준 가중 (낮을수록 >1) */
  levelWeight: number;
};

function innerMindLevelWeight(meanEnergy: number): number {
  const shift =
    (INNER_MIND_MEAN_ENERGY_MID - meanEnergy) / Math.max(1, INNER_MIND_MEAN_ENERGY_SPREAD);
  return 1 + shift;
}

/**
 * 속마음 **차이%** — 평균 에너지 대비 차이에 수준 가중을 곱함.
 * 같은 1점도 겉·속이 낮으면 차이%가 크고, 둘 다 높으면 작게 나옵니다.
 */
export function computeInnerMindAppliedGap(
  egoScore: number,
  okScore: number,
  absGap?: number,
): InnerMindAppliedGapBreakdown {
  const gap = absGap ?? Math.abs(okScore - egoScore);
  const meanEnergy = (egoScore + okScore) / 2;
  if (gap <= 0 || meanEnergy <= 0) {
    return { appliedPct: 0, meanEnergy, rawVsMeanPct: 0, levelWeight: 1 };
  }
  const rawVsMeanPct = (gap / meanEnergy) * 100;
  const levelWeight = innerMindLevelWeight(meanEnergy);
  const appliedPct = Math.min(100, Math.round(rawVsMeanPct * levelWeight));
  return { appliedPct, meanEnergy, rawVsMeanPct, levelWeight };
}

/** 주의 포인트 — 예: FC 자아(+18%) */
export function formatInnerMindPeakEgoLabel(row: InnerMindAnalysisRow): string {
  return `${row.egoShort} 자아(${formatInnerMindGapPct(row.okMinusEgo, row.gapPct)})`;
}

/** 속마음 차이% (구간·문안·차트 공통) */
export function innerMindGapPercent(egoScore: number, okScore: number, absGap: number): number {
  return computeInnerMindAppliedGap(egoScore, okScore, absGap).appliedPct;
}

function pairCopy(
  egoShort: string,
  okShort: string,
  okMinusEgo: number,
  gapPct: number,
  band: InnerMindGapBand,
  bandLabel: string,
): { summary: string; caution: string } {
  const pctSigned = formatInnerMindGapPct(okMinusEgo, gapPct);
  const pctPlain = `차이 ${gapPct}%`;
  const alignedCap = `차이 ${INNER_MIND_GAP_PCT_ALIGNED_MAX}% 이하`;

  if (band === 'aligned') {
    if (gapPct === 0 || okMinusEgo === 0) {
      return {
        summary: `겉(${egoShort})과 속(${okShort})의 차이는 ${pctPlain}로, ${alignedCap} ${INNER_MIND_GAP_BAND_LABEL.aligned}입니다.`,
        caution: '',
      };
    }
    const lead =
      okMinusEgo > 0
        ? `속(${okShort})이 겉(${egoShort}) 쪽이 조금 더 크지만, 차이는 ${pctSigned}에 그칩니다.`
        : `겉(${egoShort})이 속(${okShort}) 쪽이 조금 더 크지만, 차이는 ${pctSigned}에 그칩니다.`;
    return {
      summary: `${lead} ${alignedCap} ${INNER_MIND_GAP_BAND_LABEL.aligned}으로 볼 수 있습니다.`,
      caution: '',
    };
  }

  if (okMinusEgo > 0) {
    return {
      summary:
        `속마음(${okShort})이 겉(${egoShort})보다 큽니다(차이 ${pctSigned}, ${bandLabel}). ` +
        `밖으로는 ${egoShort}를 덜 쓰는데 안에서는 ${okShort}가 더 강해, 찜찜함·피로가 남을 수 있습니다.`,
      caution:
        band === 'urgent' || band === 'notice'
          ? '스트레스·스탬프가 쌓이기 쉬우니 역할 기대를 줄이고 속마음을 인정하는 대화가 필요합니다.'
          : 'I-메시지·휴식으로 겉맞춤 부담을 낮추세요.',
    };
  }
  return {
    summary:
      `겉(${egoShort})이 속(${okShort})보다 큽니다(차이 ${pctSigned}, ${bandLabel}). ` +
      `의도·직업상 ${egoShort} 행동을 더 보이지만 속마음과 어긋나 스트레스·스탬프가 남을 수 있습니다.`,
    caution:
      band === 'urgent' || band === 'notice'
        ? '과한 겉맞춤이 폭발적 표출로 이어질 수 있어 강도 조절·위임이 필요합니다.'
        : '속마음과 맞추는 작은 행동을 일정에 넣어 보세요.',
  };
}

/** @deprecated 점수 차이 — UI는 gapPct만 사용 */
export function formatInnerMindDiff(okMinusEgo: number): string {
  return `${Math.abs(okMinusEgo)}`;
}

const INNER_MIND_EGO_LABEL: Partial<Record<EgoOkScaleScore['id'], string>> = {
  CP: '비판적 부모',
  NP: '양육적 부모',
  FC: '자유로운 아이',
  AC: '순응하는 아이',
};

export type InnerMindAnalysisRow = InnerMindPair & {
  absGap: number;
  /** 겉+속 합 대비 차이 % */
  gapPct: number;
  band: InnerMindGapBand;
  bandLabel: string;
  egoLabel: string;
  watchSignals: string[];
  counselPoints: string[];
};

function classifyInnerMindBand(gapPct: number): { band: InnerMindGapBand; bandLabel: string } {
  if (gapPct <= INNER_MIND_GAP_PCT_ALIGNED_MAX) {
    return { band: 'aligned', bandLabel: INNER_MIND_GAP_BAND_LABEL.aligned };
  }
  if (gapPct <= INNER_MIND_GAP_PCT_MILD_MAX) {
    return { band: 'mild', bandLabel: INNER_MIND_GAP_BAND_LABEL.mild };
  }
  if (gapPct <= INNER_MIND_GAP_PCT_NOTICE_MAX) {
    return { band: 'notice', bandLabel: INNER_MIND_GAP_BAND_LABEL.notice };
  }
  return { band: 'urgent', bandLabel: INNER_MIND_GAP_BAND_LABEL.urgent };
}

/** 속 > 겉 · 강한 불일치 — 쌍별 두 번째 상담 포인트(일상 패턴 탐색) */
function innerMindUrgentInnerHigherDailyPattern(egoId: EgoOkScaleScore['id']): string {
  switch (egoId) {
    case 'CP':
      return '단호함이나 지적을 겉으로 삼키는 날이 많았는지, 그다음 혼자 있을 때 답답함·불만이 남는지 직장·가정 장면을 짧게 짚어 봅니다.';
    case 'NP':
      return '겉으로는 덜 챙긴 것 같아도 속으로 미안함이 쌓이는 날이 있는지, 이번 주에 떠오르는 사건 하나를 함께 이야기해 봅니다.';
    case 'FC':
      return '표현을 누르고 분위기에 맞춘 다음, 혼자 있을 때 찜찜함이나 피로가 몰려오는 흐름이 있는지 하루 일과를 따라가 봅니다.';
    case 'AC':
      return '밖에서는 순응이 적어 보이는데 속으로 불안·자기비하가 커지는 순간이 있는지, 최근 한두 장면을 구체적으로 물어 봅니다.';
    default:
      return '겉과 속이 어긋난 뒤 혼자 있을 때 마음이 무거워지는 때가 있는지, 일상에서 그런 날을 함께 찾아 봅니다.';
  }
}

const INNER_MIND_ALIGNED_COUNSEL_HEAD =
  '겉과 속이 잘 맞는다고 짧게 알려 주고, 유지를 위해';

/** 동일수준(차이 5% 이하) — 쌍별 유지·상담 포인트(한 문장) */
function innerMindAlignedMaintainCounsel(egoId: EgoOkScaleScore['id']): string {
  switch (egoId) {
    case 'CP':
      return `${INNER_MIND_ALIGNED_COUNSEL_HEAD} 이번 주 원칙이 관계에 도움이 됐던 장면 하나를 적어 둡니다.`;
    case 'NP':
      return `${INNER_MIND_ALIGNED_COUNSEL_HEAD} 이번 주 나 또는 다른 사람을 돌본 뒤 편했던 순간 하나를 적어 둡니다.`;
    case 'FC':
      return `${INNER_MIND_ALIGNED_COUNSEL_HEAD} 이번 주 즐거움·쉼 10분 쓰는 날을 하나 정합니다.`;
    case 'AC':
      return `${INNER_MIND_ALIGNED_COUNSEL_HEAD} 이번 주 무리 없이 맞춘 일 하나를 한 줄 적어 둡니다.`;
    default:
      return `${INNER_MIND_ALIGNED_COUNSEL_HEAD} 이번 주 잘 통했던 장면 하나를 적어 둡니다.`;
  }
}

/** 겉 > 속 · 강한 불일치 — 쌍별 두 번째 상담 포인트(속에 맞는 작은 행동) */
function innerMindUrgentOuterHigherSmallAction(egoId: EgoOkScaleScore['id']): string {
  switch (egoId) {
    case 'CP':
      return '단호한 역할만 버티지 않도록, 이번 주 거절·위임·쉬는 시간 중 하나를 골라 달력에 적어 둡니다.';
    case 'NP':
      return '다 챙기는 사람 역할에서 한 걸음 물러서기 위해, 도움을 줄이거나 나를 위한 시간을 이번 주 어느 날로 할지 정합니다.';
    case 'FC':
      return '분위기 맞추기만 하지 않도록, 솔직한 말 한마디·짧은 휴식·혼자 즐기는 시간을 이번 주 일정에 하나 넣어 봅니다.';
    case 'AC':
      return '눈치 보며 맞추기만 하지 않도록, 거절·휴식·하고 싶은 말 중 하나를 이번 주에 실행할 날짜를 함께 정합니다.';
    default:
      return '역할 연기만 반복하지 않도록, 속마음에 맞는 작은 행동 하나를 이번 주 날짜와 함께 정해 둡니다.';
  }
}

function innerMindWatchAndCounsel(
  egoId: EgoOkScaleScore['id'],
  egoShort: string,
  okShort: string,
  okMinusEgo: number,
  gapPct: number,
  band: InnerMindGapBand,
): { watchSignals: string[]; counselPoints: string[] } {
  const gapLabel = formatInnerMindGapPct(okMinusEgo, gapPct);
  if (band === 'aligned') {
    return {
      watchSignals: ['겉(이고)과 속(오케이)이 비슷해 이 축에서 역할·스트레스 갈등이 적은 편입니다.'],
      counselPoints: [innerMindAlignedMaintainCounsel(egoId)],
    };
  }
  if (band === 'mild') {
    const mildWatch =
      okMinusEgo > 0
        ? `속(${okShort})이 겉(${egoShort})보다 조금 높습니다(차이 ${gapLabel}). 가끔 찜찜함이 스칠 수 있습니다.`
        : `겉(${egoShort})이 속(${okShort})보다 조금 높습니다(차이 ${gapLabel}). 가벼운 역할 피로가 있을 수 있습니다.`;
    return {
      watchSignals: [mildWatch],
      counselPoints: ['한 주 일상에서 겉맞춤 장면이 있었는지 짧게 묻고, 부담이 없으면 넘어갑니다.'],
    };
  }
  if (okMinusEgo > 0) {
    const watch = [
      `밖에서는 ${egoShort}를 덜 쓰는데 속(${okShort})이 더 높습니다(차이 ${gapLabel}). 미묘한 불만·찜찜함이 남기 쉽습니다.`,
      band === 'urgent' ? '스탬프·스트레스가 누적되면 예민 반응으로 이어질 수 있습니다.' : '',
    ].filter(Boolean);
    const counsel =
      band === 'urgent'
        ? [
            '역할 기대를 낮추고 속마음을 인정하는 대화(감정·욕구를 말로 꺼내기)를 먼저 합니다.',
            innerMindUrgentInnerHigherDailyPattern(egoId),
          ]
        : ['I-메시지·짧은 휴식으로 겉맞춤 부담을 한 단계 낮춥니다.'];
    return { watchSignals: watch, counselPoints: counsel };
  }
  const watch = [
    `겉(${egoShort})이 속(${okShort})보다 높습니다(차이 ${gapLabel}). 의도·직업상 역할 연기가 피로로 남기 쉽습니다.`,
    band === 'urgent' ? '억누른 속마음이 한 번에 터지지 않는지 표정·톤 변화를 봅니다.' : '',
  ].filter(Boolean);
  const counsel =
    band === 'urgent'
      ? [
          '강도·빈도를 조절하고 위임·거절 연습을 구체적으로 정합니다.',
          innerMindUrgentOuterHigherSmallAction(egoId),
        ]
      : [`겉이 더 크다면, ${innerMindUrgentOuterHigherSmallAction(egoId)}`];
  return { watchSignals: watch, counselPoints: counsel };
}

export function buildInnerMindAnalysisRows(pairs: InnerMindPair[]): InnerMindAnalysisRow[] {
  return pairs.map((pair) => {
    const absGap = Math.abs(pair.okMinusEgo);
    const gapPct = innerMindGapPercent(pair.egoScore, pair.okScore, absGap);
    const { band, bandLabel } = classifyInnerMindBand(gapPct);
    const { summary, caution } = pairCopy(
      pair.egoShort,
      pair.okShort,
      pair.okMinusEgo,
      gapPct,
      band,
      bandLabel,
    );
    const { watchSignals, counselPoints } = innerMindWatchAndCounsel(
      pair.egoId,
      pair.egoShort,
      pair.okShort,
      pair.okMinusEgo,
      gapPct,
      band,
    );
    return {
      ...pair,
      summary,
      caution,
      absGap,
      gapPct,
      band,
      bandLabel,
      egoLabel: INNER_MIND_EGO_LABEL[pair.egoId] ?? pair.egoShort,
      watchSignals,
      counselPoints,
    };
  });
}

export function innerMindBandTone(band: InnerMindGapBand): string {
  if (band === 'aligned') return 'text-emerald-300/95';
  if (band === 'mild') return 'text-sky-300/95';
  if (band === 'notice') return 'text-amber-300/95';
  return 'text-rose-300/95';
}

/** 자아 탭 상담 포인트 — +/− 방향 에너지 라벨 */
export function innerMindCounselEnergySideLabel(okMinusEgo: number): string {
  if (okMinusEgo < 0) return '겉모습(에너지)';
  if (okMinusEgo > 0) return '속마음(에너지)';
  return '겉·속 에너지';
}

/** 차이% 구간별 「조금 더 / 더 / 아주 더 크다」 */
export function innerMindCounselRelativeSizePhrase(band: InnerMindGapBand): string {
  if (band === 'aligned' || band === 'mild') return '조금 더 크다';
  if (band === 'notice') return '더 크다';
  /** 강한 불일치(18%+) — 예: +38% */
  return '더 크다';
}

/** 속마음 겉·속 쌍 — 오케이 U축(타인)=CP·NP, I축(자기)=FC·AC (상담 순서 요약 표기용) */
export const INNER_MIND_COUNSEL_FLOW_AXIS_LABEL: Partial<Record<EgoScaleId, '타인' | '자기'>> = {
  CP: '타인',
  NP: '타인',
  FC: '자기',
  AC: '자기',
};

const INNER_MIND_COUNSEL_FLOW_CHIP_ORDER: EgoScaleId[] = ['CP', 'NP', 'FC', 'AC'];

/** `CP·타인 +12%` — 패턴·축과 ±차이%를 한 덩어리로 묶음 */
export function formatInnerMindCounselFlowChip(row: InnerMindAnalysisRow): string {
  const axis = INNER_MIND_COUNSEL_FLOW_AXIS_LABEL[row.egoId];
  const pct = formatInnerMindGapPct(row.okMinusEgo, row.gapPct);
  return axis ? `${row.egoId}·${axis} ${pct}` : `${row.egoId} ${pct}`;
}

/** 겉 이고 ↔ 속 오케이 — 자율치료 주제 표기(자아 기호 중복 없음) */
export function formatInnerMindEgoOkPairShort(row: InnerMindAnalysisRow): string {
  return `겉 ${row.egoShort}↔속 ${row.okShort}`;
}

/**
 * 속마음 자율치료 카드 제목.
 * 「자기」= I+·I−(오케이) 축, 「타인」= U+·U− 축 — 겉은 이고, 속은 오케이 한 쌍입니다.
 */
export function formatInnerMindSelfHelpExampleTitle(row: InnerMindAnalysisRow): string {
  const pct = formatInnerMindGapPct(row.okMinusEgo, row.gapPct);
  return `${formatInnerMindEgoOkPairShort(row)} (${pct}) 맞추기`;
}

export function formatInnerMindOkAxisLegend(row: InnerMindAnalysisRow): string {
  const axis = INNER_MIND_COUNSEL_FLOW_AXIS_LABEL[row.egoId];
  if (axis === '타인') {
    return `타인 축(U+·U− 오케이) — 이 쌍은 겉 ${row.egoShort}와 속 ${row.okShort}`;
  }
  if (axis === '자기') {
    return `자기 축(I+·I− 오케이) — 이 쌍은 겉 ${row.egoShort}와 속 ${row.okShort}`;
  }
  return `겉 ${row.egoShort} · 속 ${row.okShort}`;
}

/** 상담 순서 속마음 — 11%↑ 전부·없으면 최고 1쌍, 칩은 ` / ` 로 구분 (U±·I± 숫자는 생략) */
export function buildInnerMindCounselFlowTopic(rows: InnerMindAnalysisRow[]): string {
  const sorted = [...rows].sort(
    (a, b) => b.gapPct - a.gapPct || Math.abs(b.okMinusEgo) - Math.abs(a.okMinusEgo),
  );
  if (!sorted.length) return '겉·속 비교 데이터 없음';

  const notice = sorted.filter((r) => r.gapPct >= INNER_MIND_GAP_PCT_NOTICE_MIN);
  const picks = notice.length > 0 ? notice : sorted.slice(0, 1);
  if (picks.length === 1 && picks[0]!.gapPct <= INNER_MIND_GAP_PCT_ALIGNED_MAX && notice.length === 0) {
    return '5쌍 동일수준 (차이 5% 이하)';
  }
  const order = (id: EgoScaleId) => INNER_MIND_COUNSEL_FLOW_CHIP_ORDER.indexOf(id);
  const ordered = [...picks].sort((a, b) => order(a.egoId) - order(b.egoId));
  return ordered.map(formatInnerMindCounselFlowChip).join(' / ');
}

export function buildInnerMindOverviewSummary(rows: InnerMindAnalysisRow[]): string {
  const alertRows = rows.filter((row) => row.band !== 'aligned');
  if (alertRows.length === 0) {
    return `CP·NP·FC·AC 네 쌍 모두 차이 ${INNER_MIND_GAP_PCT_ALIGNED_MAX}% 이하로 겉·속이 맞습니다. 역할 피로보다 현재 균형을 유지하는 대화가 적합합니다.`;
  }
  const peak = [...alertRows].sort((a, b) => b.gapPct - a.gapPct)[0]!;
  return `차이 ${INNER_MIND_GAP_PCT_MILD_MIN}% 이상 ${alertRows.length}쌍 · 가장 큼 ${formatInnerMindPeakEgoLabel(peak)} · ${peak.bandLabel}`;
}

const INNER_MIND_GLANCE_PAIR_ORDER: EgoOkScaleScore['id'][] = ['CP', 'NP', 'FC', 'AC'];

/** 한눈 요약 — 섹션당 최대 줄 수(현황·주의·상담 각 1~2줄) */
const INNER_MIND_GLANCE_MAX_LINES = 2;

export type InnerMindAtAGlanceSection = {
  key: 'overview' | 'signals' | 'counsel';
  label: string;
  /** 문장·항목 단위 — UI에서 줄바꿈·불릿 표시 */
  lines: string[];
};

function innerMindGlanceSplitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?。])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function innerMindGlanceClampLines(lines: string[], max = INNER_MIND_GLANCE_MAX_LINES): string[] {
  return lines.filter(Boolean).slice(0, max);
}

function innerMindGlanceFirstSentence(text: string): string {
  const trimmed = text.replace(/\s+/g, ' ').trim();
  if (!trimmed) return '';
  const match = trimmed.match(/^[^.!?]+(?:[.!?]|$)/);
  return (match?.[0] ?? trimmed).trim();
}

function orderInnerMindGlanceRows(rows: InnerMindAnalysisRow[]): InnerMindAnalysisRow[] {
  const byId = Object.fromEntries(rows.map((row) => [row.egoId, row]));
  return INNER_MIND_GLANCE_PAIR_ORDER.flatMap((id) => (byId[id] ? [byId[id]!] : []));
}

function innerMindGlanceSortByGap(rows: InnerMindAnalysisRow[]): InnerMindAnalysisRow[] {
  const order = (id: EgoOkScaleScore['id']) => INNER_MIND_GLANCE_PAIR_ORDER.indexOf(id);
  return [...rows].sort((a, b) => b.gapPct - a.gapPct || order(a.egoId) - order(b.egoId));
}

/** 상담·한눈 요약 우선 — 차이 11% 이상(주의 요함·강한 불일치) */
function innerMindGlancePriorityRows(rows: InnerMindAnalysisRow[]): InnerMindAnalysisRow[] {
  return innerMindGlanceSortByGap(rows.filter((row) => row.gapPct >= INNER_MIND_GAP_PCT_NOTICE_MIN));
}

function innerMindGlancePriorityChain(rows: InnerMindAnalysisRow[]): string {
  return innerMindGlancePriorityRows(rows)
    .map((row) => `${row.egoShort}(${row.bandLabel})`)
    .join(' → ');
}

function innerMindGlanceProblemLine(row: InnerMindAnalysisRow): string {
  if (row.caution?.trim()) return row.caution.trim();
  const watch = row.watchSignals.find(Boolean);
  if (watch) return innerMindGlanceFirstSentence(watch);
  return innerMindGlanceFirstSentence(row.summary);
}

function innerMindGlanceSignalTag(row: InnerMindAnalysisRow): string {
  const axis = INNER_MIND_COUNSEL_FLOW_AXIS_LABEL[row.egoId];
  return axis ? `${row.egoShort}(${axis})` : row.egoShort;
}

const INNER_MIND_GLANCE_SIGNAL_BRIEF_MAX = 52;

/** 한눈 요약 주의 — 설명은 평서형 「~다.」로 통일 */
function innerMindGlanceSignalBriefDaPolish(text: string): string {
  let t = text.replace(/\s+/g, ' ').trim();
  t = t.replace(/…+$/, '');
  t = t.replace(/\.+$/, '');
  if (/필요합니다$/.test(t)) t = t.replace(/필요합니다$/, '필요하다');
  else if (/낮추세요$/.test(t)) t = t.replace(/낮추세요$/, '낮춰야 한다');
  else if (/넘어갑니다$/.test(t)) t = t.replace(/넘어갑니다$/, '넘어간다');
  else if (/확인합니다$/.test(t)) t = t.replace(/확인합니다$/, '확인한다');
  else if (/충분합니다$/.test(t)) t = t.replace(/충분합니다$/, '충분하다');
  else if (/정합니다$/.test(t)) t = t.replace(/정합니다$/, '정한다');
  else if (/합니다$/.test(t)) t = t.replace(/합니다$/, '한다');
  else if (/됩니다$/.test(t)) t = t.replace(/됩니다$/, '된다');
  else if (/있습니다$/.test(t)) t = t.replace(/있습니다$/, '있다');
  else if (/입니다$/.test(t)) t = t.replace(/입니다$/, '이다');
  if (!/다\.?$/.test(t.slice(-2))) {
    t = `${t}다`;
  }
  return t.endsWith('다.') ? t : `${t.replace(/다$/, '다')}.`;
}

function innerMindGlanceSignalCanonicalBrief(row: InnerMindAnalysisRow): string | null {
  if (row.band !== 'notice' && row.band !== 'urgent') return null;
  if (row.okMinusEgo > 0) {
    return row.band === 'urgent'
      ? '스탬프가 쌓이기 쉬우니 역할 기대를 낮추고 속마음 인정 대화가 필요하다.'
      : '속이 겉보다 커 찜찜함이 남기 쉬우니 겉맞춤 부담을 낮춘다.';
  }
  if (row.okMinusEgo < 0) {
    return row.band === 'urgent'
      ? '겉맞춤이 과하면 터짐으로 이어질 수 있어 강도 조절·위임이 필요하다.'
      : '겉이 속보다 커 역할 피로가 남기 쉬우니 작은 행동을 일정에 넣는다.';
  }
  return null;
}

function innerMindGlanceClampBriefDa(text: string, max = INNER_MIND_GLANCE_SIGNAL_BRIEF_MAX): string {
  const polished = innerMindGlanceSignalBriefDaPolish(text);
  if (polished.length <= max) return polished;
  const slice = polished.slice(0, max - 1);
  const cut = slice.replace(/\s+\S*$/, '').trim();
  const base = cut.length >= 12 ? cut : slice.trim();
  return innerMindGlanceSignalBriefDaPolish(base);
}

function innerMindGlanceSignalBrief(row: InnerMindAnalysisRow): string {
  const canonical = innerMindGlanceSignalCanonicalBrief(row);
  if (canonical) return canonical;
  return innerMindGlanceClampBriefDa(innerMindGlanceProblemLine(row));
}

/** 고정 주의 신호 문장(현황 외) — 테스트·UI 공통 */
export function innerMindGlanceSignalProseLine(text: string): string {
  return innerMindGlanceClampBriefDa(text);
}

function innerMindGlanceOneSignalClause(row: InnerMindAnalysisRow): string {
  return `${innerMindGlanceSignalTag(row)}—${innerMindGlanceSignalBrief(row)}`;
}

function innerMindGlanceOrderRowsByPairOrder(rows: InnerMindAnalysisRow[]): InnerMindAnalysisRow[] {
  const order = (id: EgoOkScaleScore['id']) => INNER_MIND_GLANCE_PAIR_ORDER.indexOf(id);
  return [...rows].sort((a, b) => order(a.egoId) - order(b.egoId));
}

/** 동일 주의 문안 — 자아를 `CP·NP(타인)` 또는 `CP(타인)·AC(자기)` 형태로 묶음 */
function innerMindGlanceGroupedSignalTag(rows: InnerMindAnalysisRow[]): string {
  const ordered = innerMindGlanceOrderRowsByPairOrder(rows);
  const axisLabels = ordered
    .map((row) => INNER_MIND_COUNSEL_FLOW_AXIS_LABEL[row.egoId])
    .filter((axis): axis is '타인' | '자기' => axis === '타인' || axis === '자기');
  const sharedAxis = axisLabels[0];
  if (sharedAxis && axisLabels.length === ordered.length && axisLabels.every((axis) => axis === sharedAxis)) {
    return `${ordered.map((row) => row.egoShort).join('·')}(${sharedAxis})`;
  }
  return ordered.map((row) => innerMindGlanceSignalTag(row)).join('·');
}

/** 주의 문안이 같으면 자아를 묶어 한 번만 표기 — 격차 큰 순으로 그룹 정렬 */
function innerMindGlanceGroupedSignalClauses(sorted: InnerMindAnalysisRow[]): string[] {
  const briefToRows = new Map<string, InnerMindAnalysisRow[]>();
  const briefOrder: string[] = [];
  for (const row of sorted) {
    const brief = innerMindGlanceSignalBrief(row);
    if (!briefToRows.has(brief)) {
      briefToRows.set(brief, []);
      briefOrder.push(brief);
    }
    briefToRows.get(brief)!.push(row);
  }
  return briefOrder.map((brief) => {
    const rows = briefToRows.get(brief)!;
    if (rows.length === 1) return innerMindGlanceOneSignalClause(rows[0]!);
    return `${innerMindGlanceGroupedSignalTag(rows)}—${brief}`;
  });
}

/** 주의 신호 — 11%+ 축을 최대 2줄(한 줄에 2그룹까지 ` · `)로 묶음 */
function innerMindGlanceSignalLines(priority: InnerMindAnalysisRow[]): string[] {
  const sorted = innerMindGlanceSortByGap(priority);
  if (sorted.length === 0) return [];
  const clauses = innerMindGlanceGroupedSignalClauses(sorted);
  if (clauses.length <= 2) {
    return innerMindGlanceClampLines(clauses);
  }
  const mid = Math.ceil(clauses.length / 2);
  const line1 = clauses.slice(0, mid).join(' · ');
  const line2 = clauses.slice(mid).join(' · ');
  return innerMindGlanceClampLines([line1, line2]);
}

function innerMindGlanceCounselLines(priority: InnerMindAnalysisRow[]): string[] {
  if (!priority.length) return [];
  const focus = priority.map((row) => row.egoShort).join('·');
  const outerHigher = priority.some((row) => row.okMinusEgo < 0);
  const innerHigher = priority.some((row) => row.okMinusEgo > 0);
  const top = priority[0]!;
  const topLead = innerMindGlanceFirstSentence(top.counselPoints[0] ?? '');

  const lead = outerHigher
    ? `우선 ${focus} 축에서 겉 맞춤을 낮추고 위임·거절·속에 맞는 작은 행동을 날짜와 함께 정합니다.`
    : innerHigher
      ? `우선 ${focus} 축에서 역할 기대를 줄이고 속마음을 인정하는 대화를 먼저 합니다.`
      : `우선 ${focus} 축에서 일상 장면 하나를 짚어 패턴을 함께 찾습니다.`;

  const lines = [lead];
  if (topLead) {
    const tail = topLead.endsWith('.') ? topLead : `${topLead}.`;
    if (!lead.includes(tail.slice(0, 12))) lines.push(tail);
  }
  return innerMindGlanceClampLines(lines);
}

/**
 * 속마음 탭 — 네 쌍(신호·상담) 한눈 요약 (현황 / 주의 신호 / 상담 방향)
 *
 * 문안 규칙:
 * - 결과·수치 나열(「6% 이상 N곳」, 칩 나열)보다 상황·문제·대책 중심
 * - 상담 우선은 차이 {INNER_MIND_GAP_PCT_NOTICE_MIN}% 이상 축; 6~10%(조금주의)는 보조만
 */
export function buildInnerMindAtAGlanceSections(rows: InnerMindAnalysisRow[]): InnerMindAtAGlanceSection[] {
  const ordered = orderInnerMindGlanceRows(rows);
  if (!ordered.length) {
    return [{ key: 'overview', label: '현황', lines: ['겉·속 비교 데이터가 없습니다.'] }];
  }

  const nonAligned = ordered.filter((row) => row.band !== 'aligned');
  const priority = innerMindGlancePriorityRows(ordered);
  const mildOnly = ordered.filter((row) => row.band === 'mild');
  const widespread = nonAligned.length >= 3;

  let overviewLines: string[];
  if (nonAligned.length === 0) {
    overviewLines = innerMindGlanceClampLines(
      innerMindGlanceSplitSentences(
        `CP·NP·FC·AC 네 축 모두 겉·속이 맞습니다(차이 ${INNER_MIND_GAP_PCT_ALIGNED_MAX}% 이하). 역할 연기보다 지금 균형을 유지하는 대화가 적합합니다.`,
      ),
    );
  } else if (priority.length === 0) {
    overviewLines = [
      `겉·속 차이는 ${mildOnly.map((r) => r.egoShort).join('·')} 등 조금주의(6~10%)입니다. 11% 이상은 없으니 이번 주 겉맞춤·피로만 짧게 확인하면 됩니다.`,
    ];
  } else {
    const lead = widespread
      ? '네 축 모두에서 겉과 속이 벌어져 역할 연기·속 억누름이 겹치기 쉽습니다.'
      : '겉과 속 불일치가 뚜렷한 축이 있습니다.';
    overviewLines = innerMindGlanceClampLines([
      lead,
      `우선 차이 ${INNER_MIND_GAP_PCT_NOTICE_MIN}% 이상 ${innerMindGlancePriorityChain(ordered)} 순으로 상담 주제를 잡습니다.`,
    ]);
  }

  let signalLines: string[];
  if (nonAligned.length === 0) {
    signalLines = innerMindGlanceClampLines([
      innerMindGlanceSignalProseLine(
        '급한 불일치 신호는 낮다. 스트레스가 쌓이면 다시 벌어질 수 있으니 이번 주 컨디션만 확인한다.',
      ),
    ]);
  } else if (priority.length === 0) {
    signalLines = [
      innerMindGlanceSignalProseLine(
        '11% 이상은 없다. 겉맞춤·찜찜함이 스칠 때만 짧게 짚어 보면 충분하다.',
      ),
    ];
  } else {
    signalLines = innerMindGlanceSignalLines(priority);
  }

  let counselLines: string[];
  if (nonAligned.length === 0) {
    counselLines = ['잘 맞았던 장면·작은 실천 하나씩만 짧게 나눠 유지하면 됩니다.'];
  } else if (priority.length === 0) {
    counselLines = ['조금주의 축은 일상에서 겉맞춤 장면만 짧게 묻고, 부담 없으면 깊게 파지 않습니다.'];
  } else {
    counselLines = innerMindGlanceCounselLines(priority);
  }

  return [
    { key: 'overview', label: '현황', lines: overviewLines },
    { key: 'signals', label: '주의 신호', lines: signalLines },
    { key: 'counsel', label: '상담 방향', lines: counselLines },
  ];
}

const INNER_MIND_RANK_EGO_ORDER: EgoOkScaleScore['id'][] = ['CP', 'NP', 'FC', 'AC'];

export type InnerMindGapRankTier = {
  gapPct: number;
  rows: InnerMindAnalysisRow[];
};

/** 차이% 크기 순(+/− 무시) — 동순위는 CP → NP → FC → AC */
export function buildInnerMindGapRankTiers(rows: InnerMindAnalysisRow[]): InnerMindGapRankTier[] {
  const order = (id: EgoOkScaleScore['id']) => INNER_MIND_RANK_EGO_ORDER.indexOf(id);
  const sorted = [...rows].sort((a, b) => b.gapPct - a.gapPct || order(a.egoId) - order(b.egoId));
  const tiers: InnerMindGapRankTier[] = [];
  for (const row of sorted) {
    const last = tiers[tiers.length - 1];
    if (last && last.gapPct === row.gapPct) last.rows.push(row);
    else tiers.push({ gapPct: row.gapPct, rows: [row] });
  }
  return tiers;
}

/** 예: AC > NP > CP = FC */
export function formatInnerMindGapRankChain(rows: InnerMindAnalysisRow[]): string {
  return buildInnerMindGapRankTiers(rows)
    .map((tier) => tier.rows.map((r) => r.egoShort).join(' = '))
    .join(' > ');
}

export function buildInnerMindPairs(egogram: EgoOkScaleScore[], okgram: { id: OkScaleId; raw: number }[]): InnerMindPair[] {
  const egoById = Object.fromEntries(egogram.map((s) => [s.id, s]));
  const okById = Object.fromEntries(okgram.map((s) => [s.id, s.raw]));
  return PAIRS.map(({ egoId, okId, egoShort, okShort }) => {
    const egoScore = egoById[egoId]?.raw ?? 0;
    const okScore = okById[okId] ?? 0;
    const okMinusEgo = okScore - egoScore;
    const absGap = Math.abs(okMinusEgo);
    const gapPct = innerMindGapPercent(egoScore, okScore, absGap);
    const { band, bandLabel } = classifyInnerMindBand(gapPct);
    const { summary, caution } = pairCopy(egoShort, okShort, okMinusEgo, gapPct, band, bandLabel);
    return {
      egoId,
      okId,
      egoShort,
      okShort,
      egoScore,
      okScore,
      okMinusEgo,
      summary,
      caution,
    };
  });
}

type InnerMindReadingScaleId = Exclude<EgoScaleId, 'A'>;

const INNER_MIND_READING_TRAITS: Record<
  InnerMindReadingScaleId,
  { outer: string; inner: string }
> = {
  CP: {
    outer: '겉모습(CP): 규칙·책임·단호함·지적. 밖에서 드러나는 비판적 부모 에너지.',
    inner: '속마음(U−): 타인·세상에 대한 거리·불신·경계. 오케이 U− 축.',
  },
  NP: {
    outer: '겉모습(NP): 돌봄·격려·배려·헌신. 밖에서 드러나는 양육적 부모 에너지.',
    inner: '속마음(U+): 타인을 믿고 의지하려는 마음·남을 긍정적으로 보는 쪽. 오케이 U+ 축.',
  },
  FC: {
    outer: '겉모습(FC): 표현·즐거움·자발·창의. 밖에서 드러나는 자유로운 아이 에너지.',
    inner: '속마음(I+): 속으로 느끼는 긍정·자유·「나도 괜찮다」 쪽. 오케이 I+ 축.',
  },
  AC: {
    outer: '겉모습(AC): 협조·맞춤·규칙 준수. 밖에서 드러나는 순응하는 아이 에너지.',
    inner: '속마음(I−): 속으로 느끼는 자기비하·불안·「나는 안 된다」 쪽. 오케이 I− 축.',
  },
};

/** 자아 특징 탭 「속마음 읽기」 마지막 줄 — 겉·속 점수·차이%와 상담 제시 */
export function describeInnerMindReadingClosingLine(row: InnerMindAnalysisRow): string {
  const gapLabel = formatInnerMindGapPct(row.okMinusEgo, row.gapPct);
  const scorePart = `겉(${row.egoShort}) ${row.egoScore}점 · 속(${row.okShort}) ${row.okScore}점`;
  let diffPart: string;
  if (row.band === 'aligned') {
    diffPart = `이번 검사 ${scorePart}으로 차이 ${gapLabel}, ${row.bandLabel}입니다`;
  } else if (row.okMinusEgo > 0) {
    diffPart = `이번 검사 ${scorePart}, 차이 ${gapLabel}로 속마음이 겉모습보다 큽니다(${row.bandLabel})`;
  } else if (row.okMinusEgo < 0) {
    diffPart = `이번 검사 ${scorePart}, 차이 ${gapLabel}로 겉모습이 속마음보다 큽니다(${row.bandLabel})`;
  } else {
    diffPart = `이번 검사 ${scorePart}, 차이 ${gapLabel}입니다(${row.bandLabel})`;
  }
  const watch = row.watchSignals[0] ?? row.summary;
  const counsel = row.counselPoints[0] ?? row.caution;
  return `${diffPart}. ${watch} 상담에서는 ${counsel}`;
}

/** 속마음 탭 · 쌍별 「속마음 읽기」 본문(겉·속 특성 + 이번 검사) */
export function buildInnerMindReadingLines(
  scaleId: Exclude<EgoScaleId, 'A'>,
  row: InnerMindAnalysisRow,
): string[] {
  const traits = INNER_MIND_READING_TRAITS[scaleId];
  return [traits.outer, traits.inner, describeInnerMindReadingClosingLine(row)];
}

/** 자아 탭 「상담 포인트」 — 겉·속 불일치일 때만 한 줄 */
export function describeInnerMindCounselForScaleOverview(
  row: InnerMindAnalysisRow,
): string | null {
  if (row.band === 'aligned') return null;
  const counsel = row.counselPoints[0] ?? row.caution;
  return `속마음(${row.egoShort}↔${row.okShort}, ${row.bandLabel}): ${counsel}`;
}

export function innerMindCounselLineForScaleReport(
  report: EgoOkReport,
  scaleId: EgoScaleId,
): string | null {
  if (scaleId === 'A') return null;
  const pairs = buildInnerMindPairs(report.egogram, report.okgram);
  const row = buildInnerMindAnalysisRows(pairs).find((r) => r.egoId === scaleId);
  if (!row) return null;
  return describeInnerMindCounselForScaleOverview(row);
}

