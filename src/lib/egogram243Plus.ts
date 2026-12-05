/**
 * 243Plus(+) 6단계 — docs/internal-materials/ego-ok/README.md · plus243-tiers.json
 * 합계 10~50: A+(44~50) A-(37~43) B+(30~36) B-(24~29) C+(17~23) C-(10~16)
 * 부족·권장·과함의 원점수 구간은 이전 9단계와 같다(10~23 / 24~36 / 37~50).
 */
import type { EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';

export type Plus243Letter = 'A' | 'B' | 'C';
/** 1 = −(낮은 반) · 2 = +(높은 반) */
export type Plus243Degree = 1 | 2 | 3;
/** 1=가장 낮음(C-) … 6=가장 높음(A+) */
export type Plus243Stage = 1 | 2 | 3 | 4 | 5 | 6;

export type Plus243Tier = {
  letter: Plus243Letter;
  degree: Plus243Degree;
  stage: Plus243Stage;
  /** 243+ 패턴 (예: A+, B-, C-) */
  label: string;
  min: number;
  max: number;
};

const TIER_DEFS: Array<{
  stage: Plus243Stage;
  letter: Plus243Letter;
  degree: Plus243Degree;
  min: number;
  max: number;
}> = [
  { stage: 6, letter: 'A', degree: 2, min: 44, max: 50 },
  { stage: 5, letter: 'A', degree: 1, min: 37, max: 43 },
  { stage: 4, letter: 'B', degree: 2, min: 30, max: 36 },
  { stage: 3, letter: 'B', degree: 1, min: 24, max: 29 },
  { stage: 2, letter: 'C', degree: 2, min: 17, max: 23 },
  { stage: 1, letter: 'C', degree: 1, min: 10, max: 16 },
];

export const EGO_SCALE_PATTERN_ORDER: EgoScaleId[] = ['CP', 'NP', 'A', 'FC', 'AC'];

/** 짝수 단계 A+·B+·C+ / 홀수 단계 A-·B-·C- */
export function plus243PatternMark(stage: Plus243Stage): '+' | '-' {
  return stage % 2 === 0 ? '+' : '-';
}

export function formatPlus243NineStageLabel(tier: Pick<Plus243Tier, 'letter' | 'stage'>): string {
  return `${tier.letter}${plus243PatternMark(tier.stage)}`;
}

export function rawScoreToPlus243Tier(raw: number): Plus243Tier {
  const clamped = Math.min(50, Math.max(10, Math.round(raw)));
  const hit = TIER_DEFS.find((t) => clamped >= t.min && clamped <= t.max);
  const def = hit ?? TIER_DEFS[TIER_DEFS.length - 1];
  return {
    letter: def.letter,
    degree: def.degree,
    stage: def.stage,
    label: formatPlus243NineStageLabel(def),
    min: def.min,
    max: def.max,
  };
}

/** 243+ 패턴 표기 (A+ … C-) */
export function plus243TierToAscii(tier: Plus243Tier): string {
  return formatPlus243NineStageLabel(tier);
}

/** 1~2 하늘 · 3~4 녹색 · 5~6 분홍 */
export function plus243StageDigitColor(stage: Plus243Stage): string {
  if (stage <= 2) return '#7dd3fc';
  if (stage <= 4) return '#34d399';
  return '#f472b6';
}

/** 243+ 패턴 지수: 짝수 → + , 홀수 → − */
export type Plus243StageExponentGlyph = 'minus' | 'circle' | 'plus';

/** 지수 + 전용 (구간색과 무관, 진한 푸른색) — 구식 기본값 */
export const PLUS243_EXPONENT_PLUS_COLOR = '#0284c7';
/** 종합 그래프 좌측 라벨: + 빨강 · − 파랑 */
export const PLUS243_EXPONENT_AXIS_PLUS_COLOR = '#dc2626';
export const PLUS243_EXPONENT_AXIS_MINUS_COLOR = '#0284c7';
/** 리포트 243+ 패턴: + 갈색 · − 녹색 */
export const PLUS243_EXPONENT_REPORT_PLUS_COLOR = '#92400e';
export const PLUS243_EXPONENT_REPORT_MINUS_COLOR = '#15803d';
/** 알파벳 대비 지수 크기·굵기 (그래프 좌측 라벨과 동일 em) */
export const PLUS243_EXPONENT_DISPLAY_EM_CLASS = 'text-[1.08em]';
/** 지수 동그라미(6단계 체계에서는 쓰지 않음) */
export const PLUS243_EXPONENT_ZERO_COLOR = '#27272a';
/** 지수 +/− stroke 두께 */
export const PLUS243_EXPONENT_STROKE_PX = 0.5;
/** 지수 동그라미 테두리 (px) */
export const PLUS243_EXPONENT_CIRCLE_BORDER_PX = 1.1;

export function plus243StageExponentGlyph(stage: Plus243Stage): Plus243StageExponentGlyph {
  return plus243PatternMark(stage) === '+' ? 'plus' : 'minus';
}

/** @deprecated plus243StageExponentGlyph 사용 */
export function plus243StageExponentSign(stage: Plus243Stage): '-' | '+' | 'o' {
  const g = plus243StageExponentGlyph(stage);
  if (g === 'minus') return '-';
  if (g === 'circle') return 'o';
  return '+';
}

export type Plus243ScaleEntry = {
  tier: Plus243Tier;
  /** 243패턴(A/B/C) — 척도별 threeLevel */
  pattern243Letter: 'A' | 'B' | 'C';
};

export type Pattern243Plus = {
  /** CP→NP→A→FC→AC — 243 패턴 (예: B+B-A+…) */
  codeAscii: string;
  codeLabel: string;
  byScale: Record<EgoScaleId, Plus243ScaleEntry>;
  /** CP+NP, A 단독, FC+AC 그룹 (243Plus 요약) */
  groups: {
    cpNp: { sum: number; tier: Plus243Tier };
    a: { sum: number; tier: Plus243Tier };
    fcAc: { sum: number; tier: Plus243Tier };
  };
};

export function plus243DisplayAscii(entry: Plus243ScaleEntry): string {
  return plus243TierToAscii(entry.tier);
}

export function buildPattern243Plus(egogram: EgoOkScaleScore[]): Pattern243Plus {
  const byId = Object.fromEntries(egogram.map((s) => [s.id, s])) as Record<EgoScaleId, EgoOkScaleScore>;
  const byScale = {} as Record<EgoScaleId, Plus243ScaleEntry>;
  for (const id of EGO_SCALE_PATTERN_ORDER) {
    const three = byId[id].threeLevel;
    const letter = three === 'A' || three === 'B' || three === 'C' ? three : 'C';
    byScale[id] = {
      tier: rawScoreToPlus243Tier(byId[id].raw),
      pattern243Letter: letter,
    };
  }
  const codeAscii = EGO_SCALE_PATTERN_ORDER.map((id) => plus243DisplayAscii(byScale[id])).join('');
  const codeLabel = codeAscii;

  const cp = byId.CP.raw;
  const np = byId.NP.raw;
  const aRaw = byId.A.raw;
  const fc = byId.FC.raw;
  const ac = byId.AC.raw;
  const cpNpSum = cp + np;
  const fcAcSum = fc + ac;

  return {
    codeAscii,
    codeLabel,
    byScale,
    groups: {
      cpNp: { sum: cpNpSum, tier: rawScoreToPlus243Tier(cpNpSum) },
      a: { sum: aRaw, tier: rawScoreToPlus243Tier(aRaw) },
      fcAc: { sum: fcAcSum, tier: rawScoreToPlus243Tier(fcAcSum) },
    },
  };
}

export type Plus243StageBand = 'deficit' | 'normal' | 'excess';

/**
 * 보고서 설명 기준 (계단 이동 가정)
 * - 1~2: 에너지 사용 부족 · 3~4: 권장 · 5~6: 에너지 사용 과다
 * - 이탈 언급은 현재 단계의 ±1 계단만 (egogramEnergyStageComments)
 */
export function plus243StageBand(stage: Plus243Stage): Plus243StageBand {
  if (stage <= 2) return 'deficit';
  if (stage <= 4) return 'normal';
  return 'excess';
}

export function plus243StageBandLabel(band: Plus243StageBand): string {
  if (band === 'deficit') return '부족';
  if (band === 'normal') return '보통';
  return '과함';
}

export function formatPlus243StageLabel(tier: Plus243Tier): string {
  return `243+ 플러스 ${tier.stage}단계`;
}

/** 3~4단계(B-·B+, 원점수 24~36) — 6단계 점수표의 권장 구간 */
export const PLUS243_RECOMMENDED_STAGE_MIN = 3 as Plus243Stage;
export const PLUS243_RECOMMENDED_STAGE_MAX = 4 as Plus243Stage;
export const PLUS243_STAGE_TOP = 6 as Plus243Stage;

/** 종합 그래프 축: 좌 A+·A-·B+·B-·C+·C- , 우 6~1단계. 점수는 구간 중앙 */
/** 1|2 … 5|6 단계가 바뀌는 눈금(상위 단계 min) — 종합 그래프 점선용 */
export function plus243StageBoundaryScores(): number[] {
  return [...TIER_DEFS]
    .sort((a, b) => a.stage - b.stage)
    .slice(1)
    .map((t) => t.min);
}

export function plus243StageAxisRows(): Array<{
  stage: Plus243Stage;
  pattern: string;
  center: number;
}> {
  return TIER_DEFS.map((t) => {
    const glyph = plus243StageExponentGlyph(t.stage);
    const mark = glyph === 'plus' ? '+' : glyph === 'minus' ? '-' : '';
    return {
      stage: t.stage,
      pattern: `${t.letter}${mark}`,
      center: (t.min + t.max) / 2,
    };
  });
}

/**
 * 좌측 점수 눈금 인접 쌍 사이(1~6구간)에 맞춘 패턴·단계 행. ticks[0]은 0 등 하한, 이후 6쌍.
 * 예: [0,10,16,23,29,36,43,50] → C-(10~16 중앙) … A+(43~50 중앙).
 */
export function plus243StageAxisRowsBetweenScoreTicks(ticks: readonly number[]): Array<{
  stage: Plus243Stage;
  pattern: string;
  center: number;
}> {
  const byStage = [...plus243StageAxisRows()].sort((a, b) => a.stage - b.stage);
  if (ticks.length !== byStage.length + 2) {
    throw new Error(`Expected ${byStage.length + 2} score ticks, got ${ticks.length}`);
  }
  return byStage.map((row, i) => {
    const lo = ticks[i + 1]!;
    const hi = ticks[i + 2]!;
    return { ...row, center: (lo + hi) / 2 };
  });
}

export function plus243RecommendedRawRange(): { min: number; max: number } {
  const low = TIER_DEFS.find((t) => t.stage === PLUS243_RECOMMENDED_STAGE_MIN)!;
  const high = TIER_DEFS.find((t) => t.stage === PLUS243_RECOMMENDED_STAGE_MAX)!;
  return { min: low.min, max: high.max };
}

/** 3~4단계 = 권장 구간 (점수·단계 판정의 단일 기준) */
export function isPlus243RecommendedStage(stage: Plus243Stage): boolean {
  return stage >= PLUS243_RECOMMENDED_STAGE_MIN && stage <= PLUS243_RECOMMENDED_STAGE_MAX;
}

export function isPlus243RecommendedRaw(raw: number): boolean {
  return isPlus243RecommendedStage(rawScoreToPlus243Tier(raw).stage);
}

/** 최초 단계 언급(점수 없음) — 권장이면 (권장구간 3~4단계) */
export function formatCurrentStageLeadIn(tier: Plus243Tier): string {
  const tag = ` · ${tier.label}`;
  if (isPlus243RecommendedStage(tier.stage)) {
    return `현재 ${tier.stage}단계(권장구간 3~4단계)${tag}`;
  }
  if (tier.stage <= 2) {
    return `현재 ${tier.stage}단계(부족 1~2단계)${tag}`;
  }
  return `현재 ${tier.stage}단계(과잉 5~6단계)${tag}`;
}
