import {
  lifePositionDominantOkScaleIds,
  lifePositionJudgmentBracket,
  lifePositionJudgmentCode,
  lifePositionSelfOtherPoleLabels,
  okLifeAxes,
} from '@/lib/egoOkOkLifePosition';
import {
  INNER_MIND_GAP_PCT_ALIGNED_MAX,
  INNER_MIND_GAP_PCT_MILD_MAX,
  INNER_MIND_GAP_PCT_MILD_MIN,
  INNER_MIND_GAP_PCT_NOTICE_MAX,
  INNER_MIND_GAP_PCT_NOTICE_MIN,
  INNER_MIND_GAP_PCT_URGENT_MIN,
  innerMindBandTone,
  type InnerMindGapBand,
} from '@/lib/egoOkInnerMind';
import type { EgoOkReport, LifePositionKind } from '@/lib/egoOkScoring';

export type LifePositionAxisId = 'overall' | 'u' | 'i';

export type LifePositionAxisBand = InnerMindGapBand;

export const LIFE_POSITION_GAP_BAND_LABEL: Record<InnerMindGapBand, string> = {
  aligned: '긍정·부정 균형적',
  mild: '한쪽으로 살짝 기울음',
  notice: '한방향으로 기움',
  urgent: '한방향으로 몰입',
};

/** 좌표 강도 막대 기준 — 칸 아래 짧은 라벨 */
export const LIFE_POSITION_BAR_TIER_CAPTION: Record<InnerMindGapBand, string> = {
  aligned: '균형',
  mild: '살짝 기울',
  notice: '한쪽 기움',
  urgent: '한쪽 몰입',
};

/** 속마음과 동일 차이% 구간 — 인생태도용 쉬운 제목 */
export const LIFE_POSITION_GAP_PCT_RULES: readonly {
  band: InnerMindGapBand;
  rangeLabel: string;
  label: string;
  shortCaption: string;
}[] = [
  {
    band: 'aligned',
    rangeLabel: `0~${INNER_MIND_GAP_PCT_ALIGNED_MAX}%`,
    label: LIFE_POSITION_GAP_BAND_LABEL.aligned,
    shortCaption: LIFE_POSITION_BAR_TIER_CAPTION.aligned,
  },
  {
    band: 'mild',
    rangeLabel: `${INNER_MIND_GAP_PCT_MILD_MIN}~${INNER_MIND_GAP_PCT_MILD_MAX}%`,
    label: LIFE_POSITION_GAP_BAND_LABEL.mild,
    shortCaption: LIFE_POSITION_BAR_TIER_CAPTION.mild,
  },
  {
    band: 'notice',
    rangeLabel: `${INNER_MIND_GAP_PCT_NOTICE_MIN}~${INNER_MIND_GAP_PCT_NOTICE_MAX}%`,
    label: LIFE_POSITION_GAP_BAND_LABEL.notice,
    shortCaption: LIFE_POSITION_BAR_TIER_CAPTION.notice,
  },
  {
    band: 'urgent',
    rangeLabel: `${INNER_MIND_GAP_PCT_URGENT_MIN}% 이상`,
    label: LIFE_POSITION_GAP_BAND_LABEL.urgent,
    shortCaption: LIFE_POSITION_BAR_TIER_CAPTION.urgent,
  },
];

export const LIFE_POSITION_SIGN_LEGEND: readonly {
  sign: '+' | '−';
  headline: string;
  detail: string;
}[] = [
  {
    sign: '+',
    headline: '긍정',
    detail: '자기+·타인+ (U+>U−, I+>I−일 때 긍정 방향)',
  },
  {
    sign: '−',
    headline: '부정',
    detail: '자기−·타인− (U−>U+, I−>I+일 때 부정 방향)',
  },
];

/** 차이 % → 원 반경 4단계 (1/4~끝까지) */
export function lifePositionRadialFillTier(gapPct: number): 1 | 2 | 3 | 4 {
  if (gapPct <= INNER_MIND_GAP_PCT_ALIGNED_MAX) return 1;
  if (gapPct <= INNER_MIND_GAP_PCT_MILD_MAX) return 2;
  if (gapPct <= INNER_MIND_GAP_PCT_NOTICE_MAX) return 3;
  return 4;
}

export function lifePositionRadialRadius(tier: 1 | 2 | 3 | 4, maxR = 48): number {
  return (maxR * tier) / 4;
}

/** 4번째 등분(urgent) 2차 세분화 상한 — 표시 차이 % 최대 100 */
const LIFE_POSITION_INTENSITY_TIER4_MAX_PCT = 100;

/** 해석 구간 tier별 차이 % 범위 (2차 세분화용) */
export function lifePositionTierGapPctBand(tier: 1 | 2 | 3 | 4): {
  minPct: number;
  maxPct: number;
} {
  if (tier === 1) return { minPct: 0, maxPct: INNER_MIND_GAP_PCT_ALIGNED_MAX };
  if (tier === 2) {
    return { minPct: INNER_MIND_GAP_PCT_MILD_MIN, maxPct: INNER_MIND_GAP_PCT_MILD_MAX };
  }
  if (tier === 3) {
    return { minPct: INNER_MIND_GAP_PCT_NOTICE_MIN, maxPct: INNER_MIND_GAP_PCT_NOTICE_MAX };
  }
  return { minPct: INNER_MIND_GAP_PCT_URGENT_MIN, maxPct: LIFE_POSITION_INTENSITY_TIER4_MAX_PCT };
}

/**
 * 강도 막대·원형 채움 공통 — 1~3단계 합 50%(각 1/6), 4단계 50%
 * (차이 % 스케일 18~100%가 넓어 4단계 칸을 넓게)
 */
export const LIFE_POSITION_BAR_TIER_FLEX_WEIGHT = [1, 1, 1, 3] as const;

const LIFE_POSITION_TIER_WEIGHT_SUM = LIFE_POSITION_BAR_TIER_FLEX_WEIGHT.reduce(
  (a, b) => a + b,
  0,
);

function lifePositionBarTierSegmentStart(tier: 1 | 2 | 3 | 4): number {
  let start = 0;
  for (let i = 0; i < tier - 1; i += 1) {
    start += LIFE_POSITION_BAR_TIER_FLEX_WEIGHT[i];
  }
  return start / LIFE_POSITION_TIER_WEIGHT_SUM;
}

/** 막대·원형 공통 — 채움 끝 위치(0~1), 2차 % 보간 포함 */
export function lifePositionIntensityFillPosition(gapPct: number): number {
  const tier = lifePositionRadialFillTier(gapPct);
  const segStart = lifePositionBarTierSegmentStart(tier);
  const segWidth = LIFE_POSITION_BAR_TIER_FLEX_WEIGHT[tier - 1] / LIFE_POSITION_TIER_WEIGHT_SUM;
  const { minPct, maxPct } = lifePositionTierGapPctBand(tier);
  const fillPct = lifePositionGapPctForShapeFill(gapPct);
  const clamped = Math.max(minPct, Math.min(maxPct, fillPct));
  const denom = maxPct - minPct;
  const t = denom <= 0 ? 1 : (clamped - minPct) / denom;
  return segStart + segWidth * t;
}

/** @deprecated alias — 막대 전체 길이 대비 0~1 */
export function lifePositionBarFillPosition(gapPct: number): number {
  return lifePositionIntensityFillPosition(gapPct);
}

/** 1·2차 보간 반경 — 막대와 동일 단계 폭 */
export function lifePositionRadialFillOuterRadius(
  gapPct: number,
  rInner: number,
  rOuter = 48,
): number {
  const span = rOuter - rInner;
  const pos = lifePositionIntensityFillPosition(gapPct);
  return Math.max(rInner, Math.min(rOuter, rInner + span * pos));
}

/** 막대·원 강도 — 채움 비율 0~1 */
export function lifePositionAxisIntensityFillRatio(gapPct: number): number {
  return lifePositionIntensityFillPosition(gapPct);
}

/** 원형 눈금 — 4단계 경계 반경 (rInner~rOuter) */
export function lifePositionRadialTierTickRadii(rInner: number, rOuter: number): number[] {
  const span = rOuter - rInner;
  let cum = 0;
  return ([1, 2, 3, 4] as const).map((tier) => {
    cum += LIFE_POSITION_BAR_TIER_FLEX_WEIGHT[tier - 1];
    return rInner + (span * cum) / LIFE_POSITION_TIER_WEIGHT_SUM;
  });
}

/**
 * 막대 단계별 채움 비율(0~1).
 * 1) 해석 tier 2) 단계 안 % 보간 3) 이전 단계 100% 4) 0% → 1% 강도
 */
export function lifePositionBarSegmentFillFromGapPct(
  segment: 1 | 2 | 3 | 4,
  gapPct: number,
): number {
  const tier = lifePositionRadialFillTier(gapPct);
  if (segment < tier) return 1;
  if (segment > tier) return 0;
  const pos = lifePositionIntensityFillPosition(gapPct);
  const segStart = lifePositionBarTierSegmentStart(segment);
  const total = LIFE_POSITION_BAR_TIER_FLEX_WEIGHT.reduce((a, b) => a + b, 0);
  const segWidth = LIFE_POSITION_BAR_TIER_FLEX_WEIGHT[segment - 1] / total;
  if (segWidth <= 0) return 1;
  return Math.max(0, Math.min(1, (pos - segStart) / segWidth));
}

/** 전체 막대 0~1 채움 (칸 분할용) */
export function lifePositionBarSegmentFill(segment: 1 | 2 | 3 | 4, fillRatio: number): number {
  const start = (segment - 1) / 4;
  const end = segment / 4;
  if (fillRatio <= start) return 0;
  if (fillRatio >= end) return 1;
  return (fillRatio - start) / (end - start);
}

const LIFE_POSITION_BAND_SEVERITY: Record<LifePositionAxisBand, number> = {
  aligned: 0,
  mild: 1,
  notice: 2,
  urgent: 3,
};

export const LIFE_POSITION_DOT_FILL: Record<LifePositionAxisBand, string> = {
  aligned: '#10b981',
  mild: '#38bdf8',
  notice: '#f59e0b',
  urgent: '#f472b6',
};

function lifePositionWorseBand(a: LifePositionAxisBand, b: LifePositionAxisBand): LifePositionAxisBand {
  return LIFE_POSITION_BAND_SEVERITY[a] >= LIFE_POSITION_BAND_SEVERITY[b] ? a : b;
}

/** 검사 점 — 축별 차이% 4단계(1/4~4/4) × 부호, 가로 자기·세로 타인 */
export function lifePositionQuadrantDot(
  uSignedGap: number,
  iSignedGap: number,
  uGapPct: number,
  iGapPct: number,
  opts?: { cx?: number; cy?: number; axisMax?: number },
): { x: number; y: number; band: LifePositionAxisBand } {
  const cx = opts?.cx ?? 50;
  const cy = opts?.cy ?? 50;
  const axisMax = opts?.axisMax ?? 48;

  const uActive = uSignedGap !== 0 || uGapPct > 0;
  const iActive = iSignedGap !== 0 || iGapPct > 0;
  if (!uActive && !iActive) {
    return { x: cx, y: cy, band: 'aligned' };
  }

  const uTier = uActive ? lifePositionRadialFillTier(uGapPct) : 0;
  const iTier = iActive ? lifePositionRadialFillTier(iGapPct) : 0;
  const uDist = (uTier / 4) * axisMax;
  const iDist = (iTier / 4) * axisMax;
  const uDir = uSignedGap >= 0 ? 1 : -1;
  const iDir = iSignedGap >= 0 ? 1 : -1;

  let x = cx + (iTier > 0 ? iDir * iDist : 0);
  let y = cy - (uTier > 0 ? uDir * uDist : 0);

  const dx = x - cx;
  const dy = y - cy;
  const r = Math.hypot(dx, dy);
  if (r > axisMax && r > 0) {
    const scale = axisMax / r;
    x = cx + dx * scale;
    y = cy + dy * scale;
  }

  const uBand = classifyLifePositionAxisBand(uGapPct).band;
  const iBand = classifyLifePositionAxisBand(iGapPct).band;
  const band = lifePositionWorseBand(uBand, iBand);
  return { x, y, band };
}

/** @deprecated 점수 차이 구간 — LIFE_POSITION_GAP_PCT_RULES 사용 */
export const LIFE_POSITION_AXIS_GAP_RULES = LIFE_POSITION_GAP_PCT_RULES;
export const LIFE_POSITION_AXIS_GAP_FAVORABLE_MIN = INNER_MIND_GAP_PCT_ALIGNED_MAX;

/** 인생태도 긍정·부정 차이 % 분모 — 전체 40점 기준 (속마음 가중식과 별도) */
export const LIFE_POSITION_GAP_PERCENT_DENOMINATOR = 40;

export function lifePositionAxisGapPercent(
  positiveRaw: number,
  negativeRaw: number,
): { signedGap: number; gapPct: number } {
  const signedGap = positiveRaw - negativeRaw;
  const absGap = Math.abs(signedGap);
  if (absGap <= 0) {
    return { signedGap, gapPct: 0 };
  }
  const gapPct = Math.min(
    100,
    Math.round((absGap / LIFE_POSITION_GAP_PERCENT_DENOMINATOR) * 100),
  );
  return { signedGap, gapPct };
}

export type LifePositionOkgramAxisSummary = {
  axis: 'other' | 'self';
  axisTitle: string;
  formula: string;
  positiveScale: 'U+' | 'I+';
  negativeScale: 'U−' | 'I−';
  positiveScore: number;
  negativeScore: number;
  signedGap: number;
  gapPct: number;
  gapDisplay: string;
  gapExplain: string;
  poleLabel: string;
  positive: boolean;
  band: LifePositionAxisBand;
  bandLabel: string;
};

export type LifePositionOkgramDataSummary = {
  gapPctBasis: number;
  scaleScores: readonly { id: 'U+' | 'U−' | 'I+' | 'I−'; score: number }[];
  other: LifePositionOkgramAxisSummary;
  self: LifePositionOkgramAxisSummary;
};

export function buildLifePositionOkgramDataSummary(report: EgoOkReport): LifePositionOkgramDataSummary {
  const uPlus = report.okgram.find((s) => s.id === 'U+')!.raw;
  const uMinus = report.okgram.find((s) => s.id === 'U-')!.raw;
  const iPlus = report.okgram.find((s) => s.id === 'I+')!.raw;
  const iMinus = report.okgram.find((s) => s.id === 'I-')!.raw;
  const uAxis = lifePositionAxisGapPercent(uPlus, uMinus);
  const iAxis = lifePositionAxisGapPercent(iPlus, iMinus);
  const uBand = classifyLifePositionAxisBand(uAxis.gapPct);
  const iBand = classifyLifePositionAxisBand(iAxis.gapPct);
  const poles = lifePositionSelfOtherPoleLabels(uAxis.signedGap, iAxis.signedGap);

  const otherPositive = uAxis.signedGap >= 0;
  const selfPositive = iAxis.signedGap >= 0;

  return {
    gapPctBasis: LIFE_POSITION_GAP_PERCENT_DENOMINATOR,
    scaleScores: [
      { id: 'U−', score: uMinus },
      { id: 'U+', score: uPlus },
      { id: 'I+', score: iPlus },
      { id: 'I−', score: iMinus },
    ],
    other: {
      axis: 'other',
      axisTitle: '타인 (U)',
      formula: 'U+ − U−',
      positiveScale: 'U+',
      negativeScale: 'U−',
      positiveScore: uPlus,
      negativeScore: uMinus,
      signedGap: uAxis.signedGap,
      gapPct: uAxis.gapPct,
      gapDisplay: formatLifePositionAxisGapPctVisual(uAxis.signedGap, uAxis.gapPct),
      gapExplain: formatLifePositionAxisGapPctExplain(uAxis.signedGap, uAxis.gapPct),
      poleLabel: poles.otherLabel,
      positive: otherPositive,
      band: uBand.band,
      bandLabel: uBand.bandLabel,
    },
    self: {
      axis: 'self',
      axisTitle: '자기 (I)',
      formula: 'I+ − I−',
      positiveScale: 'I+',
      negativeScale: 'I−',
      positiveScore: iPlus,
      negativeScore: iMinus,
      signedGap: iAxis.signedGap,
      gapPct: iAxis.gapPct,
      gapDisplay: formatLifePositionAxisGapPctVisual(iAxis.signedGap, iAxis.gapPct),
      gapExplain: formatLifePositionAxisGapPctExplain(iAxis.signedGap, iAxis.gapPct),
      poleLabel: poles.selfLabel,
      positive: selfPositive,
      band: iBand.band,
      bandLabel: iBand.bandLabel,
    },
  };
}

/**
 * 인생태도 차이 % 처리 규칙
 * 1) 표시(도표·그래프·타이틀·지표줄): 0 → `0~1%`
 * 2) 도형·막대 채움: 0 → 1% 강도로 보간 (`lifePositionGapPctForShapeFill`)
 * 3) 해석·설명 문장: 0 → `0%` (`formatLifePositionAxisGapPctExplain`)
 */
export const LIFE_POSITION_ZERO_GAP_PCT_VISUAL = '0~1%';

/** 도형·그래프 채움 길이용 % — 0%는 1%와 동일 강도 */
export function lifePositionGapPctForShapeFill(gapPct: number): number {
  return gapPct === 0 ? 1 : gapPct;
}

/** 설명 문장·해석용 — 실제 차이 % */
export function formatLifePositionAxisGapPctExplain(_signedGap: number, gapPct: number): string {
  return `${gapPct}%`;
}

export function formatLifePositionAxisGapPctVisual(_signedGap: number, gapPct: number): string {
  return gapPct === 0 ? LIFE_POSITION_ZERO_GAP_PCT_VISUAL : `${gapPct}%`;
}

/** 자기·타인 축 차이 % 표시 (시각용) */
export function formatLifePositionAxisGapPct(_signedGap: number, gapPct: number): string {
  return formatLifePositionAxisGapPctVisual(_signedGap, gapPct);
}

export function formatLifePositionAxisGapPctParen(gapPct: number): string {
  if (gapPct === 0) return `(0~1 %)`;
  return `(${gapPct} %)`;
}

export type LifePositionChartQuadrantId = 'tl' | 'tr' | 'bl' | 'br';

export type LifePositionAxisGapLabelPlacement = {
  /** Y축(자기) % 라벨 — 수직축 기준 좌·우 */
  ySide: 'left' | 'right';
  /** X축(타인) % 라벨 — 수평축 기준 위·아래 */
  xSide: 'top' | 'bottom';
  /** 강도 링이 보이는 수직축 구간(북쪽 반축 vs 남쪽 반축) */
  yAlongNorth: boolean;
  /** 강도 링이 보이는 수평축 구간(동쪽 반축 vs 서쪽 반축) */
  xAlongEast: boolean;
};

/**
 * U+/−·I+/− 차이 부호에 따른 % 눈금 위치(활성 사분면).
 * - 타인·자기 모두 긍정: Y 왼쪽 · X 아래
 * - 모두 부정: Y 오른쪽 · X 위
 * - 타인긍정·자기부정: Y 오른쪽 · X 아래
 * - 타인부정·자기긍정: Y 왼쪽 · X 위
 */
export function lifePositionAxisGapLabelPlacementFromGaps(
  uGap: number,
  iGap: number,
): LifePositionAxisGapLabelPlacement {
  const uPos = uGap >= 0;
  const iPos = iGap >= 0;
  if (uPos && iPos) {
    return { ySide: 'left', xSide: 'bottom', yAlongNorth: true, xAlongEast: true };
  }
  if (!uPos && !iPos) {
    return { ySide: 'right', xSide: 'top', yAlongNorth: false, xAlongEast: false };
  }
  if (uPos && !iPos) {
    return { ySide: 'right', xSide: 'bottom', yAlongNorth: true, xAlongEast: false };
  }
  return { ySide: 'left', xSide: 'top', yAlongNorth: false, xAlongEast: true };
}

export function lifePositionAxisGapLabelPlacement(
  quadrantId: LifePositionChartQuadrantId,
): LifePositionAxisGapLabelPlacement {
  switch (quadrantId) {
    case 'tr':
      return lifePositionAxisGapLabelPlacementFromGaps(1, 1);
    case 'tl':
      return lifePositionAxisGapLabelPlacementFromGaps(1, -1);
    case 'bl':
      return lifePositionAxisGapLabelPlacementFromGaps(-1, -1);
    case 'br':
      return lifePositionAxisGapLabelPlacementFromGaps(-1, 1);
  }
}

export function classifyLifePositionAxisBand(gapPct: number): {
  band: LifePositionAxisBand;
  bandLabel: string;
} {
  if (gapPct <= INNER_MIND_GAP_PCT_ALIGNED_MAX) {
    return { band: 'aligned', bandLabel: LIFE_POSITION_GAP_BAND_LABEL.aligned };
  }
  if (gapPct <= INNER_MIND_GAP_PCT_MILD_MAX) {
    return { band: 'mild', bandLabel: LIFE_POSITION_GAP_BAND_LABEL.mild };
  }
  if (gapPct <= INNER_MIND_GAP_PCT_NOTICE_MAX) {
    return { band: 'notice', bandLabel: LIFE_POSITION_GAP_BAND_LABEL.notice };
  }
  return { band: 'urgent', bandLabel: LIFE_POSITION_GAP_BAND_LABEL.urgent };
}

export type LifePositionOkgramScoreChip = {
  label: 'U+' | 'U−' | 'I+' | 'I−';
  score: number;
};

export type LifePositionAnalysisRow = {
  id: LifePositionAxisId;
  ordinalLabel: string;
  title: string;
  subtitle: string;
  positiveShort: string;
  negativeShort: string;
  positiveScore: number;
  negativeScore: number;
  axisGap: number;
  axisGapPct: number;
  axisGapDisplay: string;
  band: LifePositionAxisBand;
  bandLabel: string;
  /** 종합(1번) 행 — U+·U−·I+·I− 점수 */
  okgramScores?: readonly LifePositionOkgramScoreChip[];
  /** 종합 — `자기긍정·타인부정` 판정 */
  judgmentCode?: string;
  judgmentBracket?: string;
  polePairDisplay?: string;
  selfPoleLabel?: string;
  otherPoleLabel?: string;
  uAxisGapDisplay?: string;
  iAxisGapDisplay?: string;
  /** 종합 블록 — 자기·타인 극에 해당하는 오케이그램 기호 */
  selfPoleOkgram?: 'I+' | 'I−';
  otherPoleOkgram?: 'U+' | 'U−';
  /** 종합 블록 — 종합 + 축별 해석 문단 */
  summaryLines?: string[];
  summary: string;
  strengths: string[];
  weaknesses: string[];
  watchSignals: string[];
  counselPoints: string[];
};

const KIND_ONE_LINER: Record<LifePositionKind, string> = {
  자타긍정: '나와 타인을 함께 괜찮게 보려는 태도입니다.',
  자타부정: '나와 세상 모두를 힘들게 느끼기 쉬운 태도입니다.',
  자타평평형: '극단 없이 상황에 맞게 태도를 조절합니다.',
  타인긍정: '자기는 힘들게, 타인은 괜찮게 느끼기 쉬운 태도입니다.',
  타인부정: '자기는 방어적이고 타인을 경계하기 쉬운 태도입니다.',
  자기긍정: '자기는 괜찮게, 타인은 거리 두기 쉬운 태도입니다.',
  자기부정: '자기를 낮추고 순응하기 쉬운 태도입니다.',
};

type LifePositionPoleSide = 'self' | 'other';

type LifePositionPoleCopy = {
  strengths: string[];
  weaknesses: string[];
  counsel: string[];
};

/** 자기·타인 각 극(긍정/부정) — 종합(1번) 행에서 양 축 문안을 합칠 때 사용 */
const LIFE_POSITION_POLE_COPY: Record<
  LifePositionPoleSide,
  { positive: LifePositionPoleCopy; negative: LifePositionPoleCopy }
> = {
  self: {
    positive: {
      strengths: [
        '자기 긍정: 자존감·표현·욕구를 비교적 인정하고, 「나도 괜찮다」 쪽으로 에너지가 쓰입니다.',
      ],
      weaknesses: ['자기 긍정이 과하면 자기 기준이 주변과 어긋나거나 거리두기가 커질 수 있습니다.'],
      counsel: ['I+를 유지하며 I− 순응·자기억압이 과하지 않은지 확인합니다.'],
    },
    negative: {
      strengths: [
        '자기 부정: 힘듦을 인정하고 돕기를 요청하려는 쪽으로, 솔직한 대화로 이어질 여지가 있습니다.',
      ],
      weaknesses: ['자기 부정이 강하면 순응·자기비하·무기력으로 이어지기 쉽습니다.'],
      counsel: ['I+ 활력을 키우고 I− 자기속박을 낮추는 행동 하나를 이번 주에 정합니다.'],
    },
  },
  other: {
    positive: {
      strengths: [
        '타인 긍정: 상대를 비교적 믿고 수용하는 쪽으로 마음이 기울어 관계를 맺기에 유리합니다.',
      ],
      weaknesses: ['타인 긍정만 앞서면 돌봄·배려 뒤에 자기 요구를 누르기 쉽습니다.'],
      counsel: ['U+를 유지하며 U− 비판·거리두기가 습관이 되지 않았는지 짚습니다.'],
    },
    negative: {
      strengths: [
        '타인 부정: 불안한 관계에서 스스로를 지키려는 방어가 작동할 수 있습니다.',
      ],
      weaknesses: ['타인 부정이 강하면 경계·비판·고립이 커져 신뢰 형성이 어려울 수 있습니다.'],
      counsel: [
        'U+를 키우고 U− 비판·거리두기를 낮추는 말·행동·상호작용 목표를 한 가지 정합니다.',
      ],
    },
  },
};

function lifePositionPoleCopy(side: LifePositionPoleSide, positive: boolean): LifePositionPoleCopy {
  return positive
    ? LIFE_POSITION_POLE_COPY[side].positive
    : LIFE_POSITION_POLE_COPY[side].negative;
}

function buildOverallLifePositionInsights(input: {
  uGap: number;
  iGap: number;
  uBand: LifePositionAxisBand;
  iBand: LifePositionAxisBand;
  uPctExplain: string;
  iPctExplain: string;
  poles: ReturnType<typeof lifePositionSelfOtherPoleLabels>;
  judgmentBracket: string;
}): Pick<LifePositionAnalysisRow, 'strengths' | 'weaknesses' | 'watchSignals' | 'counselPoints'> {
  const selfPole = lifePositionPoleCopy('self', input.iGap >= 0);
  const otherPole = lifePositionPoleCopy('other', input.uGap >= 0);

  const strengths = [selfPole.strengths[0]!, otherPole.strengths[0]!];

  const weaknesses = [selfPole.weaknesses[0]!, otherPole.weaknesses[0]!];

  const counselPoints = lifePositionBlockCounselPoints(input.judgmentBracket, input.iGap, input.uGap);

  const watchSignals = [
    `${input.poles.selfLabel} 차이 ${input.iPctExplain} (${LIFE_POSITION_GAP_BAND_LABEL[input.iBand]}).`,
    `${input.poles.otherLabel} 차이 ${input.uPctExplain} (${LIFE_POSITION_GAP_BAND_LABEL[input.uBand]}).`,
  ];

  return { strengths, weaknesses, watchSignals, counselPoints };
}

function axisRowCopy(
  axis: 'u' | 'i',
  signedGap: number,
  gapPct: number,
  positiveScore: number,
  negativeScore: number,
  band: LifePositionAxisBand,
): Pick<LifePositionAnalysisRow, 'summary' | 'strengths' | 'weaknesses' | 'watchSignals' | 'counselPoints'> {
  const gapExplain = formatLifePositionAxisGapPctExplain(signedGap, gapPct);
  const posName = axis === 'u' ? 'U+' : 'I+';
  const negName = axis === 'u' ? 'U−' : 'I−';
  const axisName = axis === 'u' ? '타인' : '자기';
  const polePositive = axis === 'u' ? '타인 긍정' : '자기 긍정';
  const poleNegative = axis === 'u' ? '타인 부정' : '자기 부정';

  const summary =
    gapPct === 0
      ? `${axisName} 축(${posName} ${positiveScore}점 · ${negName} ${negativeScore}점) 차이 ${gapExplain} — ${posName}와 ${negName}가 같아 한쪽으로 기울지 않고 균형에 가깝습니다.`
      : `${axisName} 축(${posName} ${positiveScore}점 · ${negName} ${negativeScore}점) 차이 ${gapExplain} — ${
          signedGap >= 0 ? polePositive : poleNegative
        } 쪽으로 ${gapPct}% 기울어 있습니다.`;

  const strengths =
    gapPct === 0
      ? [
          `${posName}와 ${negName} 점수가 같아 ${axisName} 태도가 긍정·부정 사이에서 균형에 가깝습니다.`,
        ]
      : signedGap >= 0
        ? [`${posName} 쪽이 ${negName}보다 커 ${polePositive} 방향이 살아 있습니다.`]
        : [`${negName} 우세를 일찍 알아차리면 관계·자기 보호 전략을 세우기 쉽습니다.`];

  const weaknesses =
    band === 'aligned'
      ? []
      : band === 'mild'
        ? [`${axisName} 태도가 한쪽으로 조금 기울어 있어 부담이 쌓일 수 있습니다.`]
        : [`${axisName} 태도가 ${poleNegative} 쪽으로 뚜렷해 인생태도 전체에 영향을 줄 수 있습니다.`];

  const watchSignals = [
    band === 'aligned'
      ? `${axisName} 축은 차이 ${gapExplain}로 균형에 가깝습니다.`
      : `${axisName} 축 차이 ${gapExplain} — ${LIFE_POSITION_GAP_BAND_LABEL[band]} 구간입니다.`,
  ];

  const counselPoints =
    axis === 'u'
      ? signedGap >= 0
        ? ['U+를 유지하며 U− 비판·거리두기가 과하지 않은지 최근 상황 하나를 짚습니다.']
        : [
            'U+를 키우고 U− 비판·거리두기를 낮추는 말·행동·상호작용 목표를 한 가지 정합니다.',
          ]
      : signedGap >= 0
        ? ['I+를 유지하며 I− 순응·자기억압이 과하지 않은지 확인합니다.']
        : ['I+ 활력을 키우고 I− 순응·자기속박을 낮추는 행동 하나를 이번 주에 정합니다.'];

  return { summary, strengths, weaknesses, watchSignals, counselPoints };
}

export function lifePositionBandTone(band: LifePositionAxisBand): string {
  return innerMindBandTone(band);
}

export type LifePositionAnalysisBundle = {
  block: LifePositionAnalysisRow;
  uAxis: LifePositionAnalysisRow;
  iAxis: LifePositionAnalysisRow;
};

function uniqueNonEmptyLines(...groups: (string[] | undefined)[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const g of groups) {
    if (!g) continue;
    for (const line of g) {
      const t = line.trim();
      if (!t || seen.has(t)) continue;
      seen.add(t);
      out.push(line);
    }
  }
  return out;
}

/** 종합 블록 상담 — 축 행·극 문안이 같은 주제면 한 문장으로 */
function lifePositionBlockCounselPoints(
  judgmentBracket: string,
  iGap: number,
  uGap: number,
): string[] {
  const selfPole = lifePositionPoleCopy('self', iGap >= 0);
  const otherPole = lifePositionPoleCopy('other', uGap >= 0);
  const intro = `판정 ${judgmentBracket}을 기준으로 자기·타인 축을 함께 짚으며 상담합니다.`;
  const selfLine =
    iGap >= 0
      ? selfPole.counsel[0]!
      : 'I+ 활력을 키우고 I− 순응·자기속박을 낮추는 행동 하나를 이번 주에 정합니다.';
  const otherLine =
    uGap >= 0
      ? otherPole.counsel[0]!
      : 'U+를 키우고 U− 비판·거리두기를 낮추는 말·행동·상호작용 목표를 한 가지 정합니다.';
  return [intro, selfLine, otherLine];
}

/** 종합 해석 — 축별 차이 % 문장은 줄바꿈 후 별도 단락 */
function buildOverallLifePositionSummaryParts(input: {
  judgmentBracket: string;
  kindSummary: string;
  selfLabel: string;
  otherLabel: string;
  iPctExplain: string;
  iBandLabel: string;
  uPctExplain: string;
  uBandLabel: string;
}): { summary: string; summaryLines: [string, string] } {
  const gapLine = `${input.selfLabel} 차이 ${input.iPctExplain}(${input.iBandLabel}), ${input.otherLabel} 차이 ${input.uPctExplain}(${input.uBandLabel})입니다.`;
  const leadLine = `인생태도 ${input.judgmentBracket}. ${input.kindSummary}`.trim();
  return {
    summary: `${leadLine} ${gapLine}`,
    summaryLines: [leadLine, gapLine],
  };
}

function mergeLifePositionAnalysisBlock(
  overall: LifePositionAnalysisRow,
  iRow: LifePositionAnalysisRow,
  uRow: LifePositionAnalysisRow,
  okgram: ReturnType<typeof lifePositionDominantOkScaleIds>,
  iGap: number,
  uGap: number,
): LifePositionAnalysisRow {
  return {
    ...overall,
    selfPoleOkgram: okgram.selfOkgram,
    otherPoleOkgram: okgram.otherOkgram,
    summaryLines: overall.summaryLines,
    summary: overall.summary,
    strengths: [...overall.strengths],
    weaknesses: [...overall.weaknesses],
    counselPoints: lifePositionBlockCounselPoints(overall.judgmentBracket ?? overall.title, iGap, uGap),
    watchSignals: overall.watchSignals,
  };
}

export function buildLifePositionOverviewSummary(
  report: EgoOkReport,
  bundle?: LifePositionAnalysisBundle,
): string {
  const { block: overall, uAxis: u, iAxis: i } = bundle ?? buildLifePositionAnalysisBundle(report);
  const kind = report.lifePosition.kind;
  const lead = KIND_ONE_LINER[kind] ?? report.lifePosition.summary;
  const judgment = overall?.judgmentBracket ?? `「${kind}」`;
  if (!u || !i) return `인생태도 ${judgment} — ${lead}`;
  const urgent =
    u.band === 'urgent' || i.band === 'urgent'
      ? '우선 손봐야 할 축이 있으니 자기·타인 순서를 정해 상담을 진행하면 좋습니다.'
      : u.band === 'aligned' && i.band === 'aligned'
        ? '유지·강화 대화가 적합합니다.'
        : '기울어진 축부터 짧게 점검하면 됩니다.';
  const uPct = formatLifePositionAxisGapPctExplain(u.axisGap, u.axisGapPct);
  const iPct = formatLifePositionAxisGapPctExplain(i.axisGap, i.axisGapPct);
  const selfLbl = overall?.selfPoleLabel ?? '자기';
  const otherLbl = overall?.otherPoleLabel ?? '타인';
  return `인생태도 ${judgment} — ${lead} ${selfLbl} 차이 ${iPct}(${i.bandLabel}), ${otherLbl} 차이 ${uPct}(${u.bandLabel}). ${urgent}`;
}

export function buildLifePositionAnalysisBundle(report: EgoOkReport): LifePositionAnalysisBundle {
  const uPlus = report.okgram.find((s) => s.id === 'U+')!.raw;
  const uMinus = report.okgram.find((s) => s.id === 'U-')!.raw;
  const iPlus = report.okgram.find((s) => s.id === 'I+')!.raw;
  const iMinus = report.okgram.find((s) => s.id === 'I-')!.raw;
  const { uGap, iGap } = okLifeAxes(uPlus, uMinus, iPlus, iMinus);
  const { summary: kindSummary } = report.lifePosition;
  const uAxis = lifePositionAxisGapPercent(uPlus, uMinus);
  const iAxis = lifePositionAxisGapPercent(iPlus, iMinus);
  const uBand = classifyLifePositionAxisBand(uAxis.gapPct);
  const iBand = classifyLifePositionAxisBand(iAxis.gapPct);
  const uDisplay = formatLifePositionAxisGapPctVisual(uAxis.signedGap, uAxis.gapPct);
  const iDisplay = formatLifePositionAxisGapPctVisual(iAxis.signedGap, iAxis.gapPct);
  const poles = lifePositionSelfOtherPoleLabels(uGap, iGap);
  const okgramPoles = lifePositionDominantOkScaleIds(uGap, iGap);
  const judgmentCode = lifePositionJudgmentCode(uGap, iGap);
  const judgmentBracket = lifePositionJudgmentBracket(uGap, iGap);
  const uPctExplain = formatLifePositionAxisGapPctExplain(uAxis.signedGap, uAxis.gapPct);
  const iPctExplain = formatLifePositionAxisGapPctExplain(iAxis.signedGap, iAxis.gapPct);
  const overallBand = lifePositionWorseBand(uBand.band, iBand.band);
  const overallInsights = buildOverallLifePositionInsights({
    uGap,
    iGap,
    uBand: uBand.band,
    iBand: iBand.band,
    uPctExplain,
    iPctExplain,
    poles,
    judgmentBracket,
  });

  const overall: LifePositionAnalysisRow = {
    id: 'overall',
    ordinalLabel: '종합',
    title: judgmentBracket,
    subtitle: `${report.lifePosition.summary}`,
    positiveShort: '자기·타인',
    negativeShort: '—',
    positiveScore: 0,
    negativeScore: 0,
    axisGap: uGap + iGap,
    axisGapPct: Math.max(uAxis.gapPct, iAxis.gapPct),
    axisGapDisplay: `자기 ${iDisplay} · 타인 ${uDisplay}`,
    band: overallBand,
    bandLabel: judgmentCode,
    judgmentCode,
    judgmentBracket,
    polePairDisplay: poles.pairDisplay,
    selfPoleLabel: poles.selfLabel,
    otherPoleLabel: poles.otherLabel,
    uAxisGapDisplay: uDisplay,
    iAxisGapDisplay: iDisplay,
    ...buildOverallLifePositionSummaryParts({
      judgmentBracket,
      kindSummary,
      selfLabel: poles.selfLabel,
      otherLabel: poles.otherLabel,
      iPctExplain,
      iBandLabel: iBand.bandLabel,
      uPctExplain,
      uBandLabel: uBand.bandLabel,
    }),
    strengths: overallInsights.strengths,
    weaknesses: overallInsights.weaknesses,
    watchSignals: overallInsights.watchSignals,
    counselPoints: overallInsights.counselPoints,
  };

  const uCopy = axisRowCopy('u', uAxis.signedGap, uAxis.gapPct, uPlus, uMinus, uBand.band);
  const uRow: LifePositionAnalysisRow = {
    id: 'u',
    ordinalLabel: '타인',
    title: '타인(U) 축',
    subtitle: 'U+ − U−',
    positiveShort: 'U+',
    negativeShort: 'U−',
    positiveScore: uPlus,
    negativeScore: uMinus,
    axisGap: uGap,
    axisGapPct: uAxis.gapPct,
    axisGapDisplay: uDisplay,
    band: uBand.band,
    bandLabel: uBand.bandLabel,
    ...uCopy,
  };

  const iCopy = axisRowCopy('i', iAxis.signedGap, iAxis.gapPct, iPlus, iMinus, iBand.band);
  const iRow: LifePositionAnalysisRow = {
    id: 'i',
    ordinalLabel: '자기',
    title: '자기(I) 축',
    subtitle: 'I+ − I−',
    positiveShort: 'I+',
    negativeShort: 'I−',
    positiveScore: iPlus,
    negativeScore: iMinus,
    axisGap: iGap,
    axisGapPct: iAxis.gapPct,
    axisGapDisplay: iDisplay,
    band: iBand.band,
    bandLabel: iBand.bandLabel,
    ...iCopy,
  };

  const block = mergeLifePositionAnalysisBlock(overall, iRow, uRow, okgramPoles, iGap, uGap);
  return { block, uAxis: uRow, iAxis: iRow };
}

/** 인생태도 분석 UI — 단일 종합 블록 */
export function buildLifePositionAnalysisRows(report: EgoOkReport): LifePositionAnalysisRow[] {
  return [buildLifePositionAnalysisBundle(report).block];
}

/** @deprecated — lifePositionQuadrantDot 사용 */
export function lifePositionQuadrantPlot(uGap: number, iGap: number, scale = 22): {
  x: number;
  y: number;
} {
  const clamp = (n: number) => Math.max(-1, Math.min(1, n / scale));
  return { x: clamp(iGap), y: clamp(uGap) };
}