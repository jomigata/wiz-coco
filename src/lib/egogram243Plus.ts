/**
 * 243Plus(+) 9단계 — docs/internal-materials/ego-ok/README.md · plus243-tiers.json
 * 합계 10~50 → 9단계. 표기: 문자(A/B/C) + 지수(1·4·7 −, 2·5·8 ○, 3·6·9 +). 예: B4단계 → B−
 */
import type { EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';

/** 화면 고정 — 기본 243 패턴 코드 (ABBBA 등) */
export const LABEL_PLAIN_243_PATTERN = '243패턴';
/** 화면 고정 — 「243+ 패턴」 표기 (KTAA 범례 등) */
export const LABEL_PLUS243_PATTERN = '243+ (플러스) 패턴';
export const LABEL_PLUS243_PATTERN_EVAL = `${LABEL_PLUS243_PATTERN} 종합 평가`;

export type Plus243Letter = 'A' | 'B' | 'C';
export type Plus243Degree = 1 | 2 | 3;
/** 1=가장 낮음(C1) … 9=가장 높음(A9) */
export type Plus243Stage = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export type Plus243Tier = {
  letter: Plus243Letter;
  degree: Plus243Degree;
  stage: Plus243Stage;
  /** 243+플러스 패턴 표기 (예: A+, B, C−) */
  label: string;
  /** 내부·자료 대응용 숫자 단계 표기 (예: A9, B5) */
  digitLabel: string;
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
  { stage: 9, letter: 'A', degree: 3, min: 46, max: 50 },
  { stage: 8, letter: 'A', degree: 2, min: 41, max: 45 },
  { stage: 7, letter: 'A', degree: 1, min: 37, max: 40 },
  { stage: 6, letter: 'B', degree: 3, min: 33, max: 36 },
  { stage: 5, letter: 'B', degree: 2, min: 28, max: 32 },
  { stage: 4, letter: 'B', degree: 1, min: 24, max: 27 },
  { stage: 3, letter: 'C', degree: 3, min: 19, max: 23 },
  { stage: 2, letter: 'C', degree: 2, min: 15, max: 18 },
  { stage: 1, letter: 'C', degree: 1, min: 10, max: 14 },
];

export const EGO_SCALE_PATTERN_ORDER: EgoScaleId[] = ['CP', 'NP', 'A', 'FC', 'AC'];

export function rawScoreToPlus243Tier(raw: number): Plus243Tier {
  const clamped = Math.min(50, Math.max(10, Math.round(raw)));
  const hit = TIER_DEFS.find((t) => clamped >= t.min && clamped <= t.max);
  const def = hit ?? TIER_DEFS[TIER_DEFS.length - 1];
  return {
    letter: def.letter,
    degree: def.degree,
    stage: def.stage,
    label: formatPlus243PatternLabel(def),
    digitLabel: formatPlus243NineStageDigitLabel(def),
    min: def.min,
    max: def.max,
  };
}

/** 243+ 연속 패턴 문자열 (예: B−A−C+B+B) */
export function plus243TierToAscii(tier: Plus243Tier): string {
  return formatPlus243PatternLabel(tier);
}

/** A 계통(7~9단계) — 패턴 글자·숫자 색 */
export const PLUS243_STAGE_COLOR_A_BAND = '#fb923c';
export const PLUS243_STAGE_COLOR_A_BAND_ON_LIGHT = '#ea580c';

/** 1~3 하늘 · 4~6 녹색 · 7~9 주황(A 계통) */
export function plus243StageDigitColor(stage: Plus243Stage): string {
  if (stage <= 3) return '#7dd3fc';
  if (stage <= 6) return '#34d399';
  return PLUS243_STAGE_COLOR_A_BAND;
}

/** 밝은 차트·카드 위 단계 글자 (대비 강화) */
export function plus243StageDigitColorOnLight(stage: Plus243Stage): string {
  if (stage <= 3) return '#0369a1';
  if (stage <= 6) return '#047857';
  return PLUS243_STAGE_COLOR_A_BAND_ON_LIGHT;
}

/** KTAA 243패턴(3단계) 코드 글자 A/B/C — 243+ 단계색과 동일 */
export function plus243PatternCodeLetterColor(letter: string, onLight = false): string {
  const ch = letter.trim().toUpperCase();
  if (ch === 'A') return onLight ? PLUS243_STAGE_COLOR_A_BAND_ON_LIGHT : PLUS243_STAGE_COLOR_A_BAND;
  if (ch === 'B') return onLight ? '#047857' : '#34d399';
  if (ch === 'C') return onLight ? '#0369a1' : '#7dd3fc';
  return onLight ? '#64748b' : '#cbd5e1';
}

/** 243+ 지수: 1·4·8 → −, 2·5·7 → ○, 3·6·9 → + */
export type Plus243StageExponentGlyph = 'minus' | 'circle' | 'plus';

/** 지수 − 전용 (구간 하늘색과 분리, 밝은 배경에서도 보이게) */
export const PLUS243_EXPONENT_MINUS_COLOR = '#c2410c';
/** 지수 + 전용 (진한 푸른색) */
export const PLUS243_EXPONENT_PLUS_COLOR = '#0369a1';
/** 지수 동그라미(2·5·7단계) */
export const PLUS243_EXPONENT_ZERO_COLOR = '#52525b';
/** 지수 +/− stroke 두께 (em 단위로 Plus243Display에서도 사용) */
export const PLUS243_EXPONENT_STROKE_PX = 0.72;
/** 지수 동그라미 테두리 (px) */
export const PLUS243_EXPONENT_CIRCLE_BORDER_PX = 1.35;

export function plus243StageExponentGlyph(stage: Plus243Stage): Plus243StageExponentGlyph {
  if (stage === 2 || stage === 5 || stage === 7) return 'circle';
  if (stage === 3 || stage === 6 || stage === 9) return 'plus';
  return 'minus';
}

/** 1·4·8 → −, 2·5·7 → (없음), 3·6·9 → + (평문·codeAscii · 동그라미 지수 미사용) */
export function formatPlus243ExponentPlainSuffix(stage: Plus243Stage): string {
  const glyph = plus243StageExponentGlyph(stage);
  if (glyph === 'minus') return '−';
  if (glyph === 'plus') return '+';
  return '';
}

/** 243+ UI·연속 패턴용 — A+, B, C− */
export function formatPlus243PatternLabel(tier: Pick<Plus243Tier, 'letter' | 'stage'>): string {
  return `${tier.letter}${formatPlus243ExponentPlainSuffix(tier.stage)}`;
}

/** 9단계 숫자 → UI 괄호용 243+ 패턴 (예: 7 → A, 6 → B+, 4 → B−) */
export function formatPlus243PatternLabelForStage(stage: number): string {
  const def = TIER_DEFS.find((t) => t.stage === stage);
  if (!def) return '';
  return formatPlus243PatternLabel(def);
}

/** 자료·로그용 숫자 단계 (A9 … C1) */
export function formatPlus243NineStageDigitLabel(tier: Pick<Plus243Tier, 'letter' | 'stage'>): string {
  return `${tier.letter}${tier.stage}`;
}

/** 지수 패턴 표기 (formatPlus243PatternLabel 동일) */
export function formatPlus243NineStageLabel(tier: Pick<Plus243Tier, 'letter' | 'stage'>): string {
  return formatPlus243PatternLabel(tier);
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
  /** CP→NP→A→FC→AC — 지수 패턴 연속 (예: B−A−C+B+B) */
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

/** KTAA 하단 괄호 — 성별 3단계(243패턴) CP→AC 연속 A/B/C */
export function pattern243ThreeLevelCode(egogram: readonly EgoOkScaleScore[]): string {
  return EGO_SCALE_PATTERN_ORDER.map((id) => {
    const scale = egogram.find((s) => s.id === id);
    return scale?.threeLevel ?? 'B';
  }).join('');
}

export function buildPattern243Plus(egogram: EgoOkScaleScore[]): Pattern243Plus {
  const byId = Object.fromEntries(egogram.map((s) => [s.id, s])) as Record<EgoScaleId, EgoOkScaleScore>;
  const byScale = {} as Record<EgoScaleId, Plus243ScaleEntry>;
  for (const id of EGO_SCALE_PATTERN_ORDER) {
    const tier = rawScoreToPlus243Tier(byId[id].raw);
    byScale[id] = {
      tier,
      /** 243+ 9단계 구간 문자(A/B/C) — 구 3단계 threeLevel 대신 tier.letter */
      pattern243Letter: tier.letter,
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
 * - 1~3: 에너지 사용 부족 · 4~6: 권장 · 7~9: 에너지 사용 과다
 * - 이탈 언급은 현재 단계의 ±1 계단만 (egogramEnergyStageComments)
 */
export function plus243StageBand(stage: Plus243Stage): Plus243StageBand {
  if (stage <= 3) return 'deficit';
  if (stage <= 6) return 'normal';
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

/** 4~6단계(243+플러스 권장) — 9단계 점수표만 사용 */
export const PLUS243_RECOMMENDED_STAGE_MIN = 4 as Plus243Stage;
export const PLUS243_RECOMMENDED_STAGE_MAX = 6 as Plus243Stage;

/** 종합 그래프 축: 좌 A+·A·A− … 우 9~1. 점수는 구간 중앙 */
export function plus243StageAxisRows(): Array<{
  stage: Plus243Stage;
  pattern: string;
  center: number;
}> {
  return TIER_DEFS.map((t) => {
    const glyph = plus243StageExponentGlyph(t.stage);
    const mark = glyph === 'plus' ? '+' : glyph === 'minus' ? '−' : '';
    return {
      stage: t.stage,
      pattern: `${t.letter}${mark}`,
      center: (t.min + t.max) / 2,
    };
  });
}

export function plus243RecommendedRawRange(): { min: number; max: number } {
  const low = TIER_DEFS.find((t) => t.stage === PLUS243_RECOMMENDED_STAGE_MIN)!;
  const high = TIER_DEFS.find((t) => t.stage === PLUS243_RECOMMENDED_STAGE_MAX)!;
  return { min: low.min, max: high.max };
}

/** 4~6단계 = 권장 구간 (점수·단계 판정의 단일 기준) */
export function isPlus243RecommendedStage(stage: Plus243Stage): boolean {
  return stage >= PLUS243_RECOMMENDED_STAGE_MIN && stage <= PLUS243_RECOMMENDED_STAGE_MAX;
}

export function isPlus243RecommendedRaw(raw: number): boolean {
  return isPlus243RecommendedStage(rawScoreToPlus243Tier(raw).stage);
}

/**
 * 상담·특성 설명용 — 1~9단계만 표기 (A+/B− 등 패턴 글자는 차트·연속코드용).
 * ※ transactional analysis 「A(어른)」 척도 ≠ 243+ 패턴 문자 A(7~9단계대 레터).
 */
export function formatPlus243StageExplainPhrase(tier: Plus243Tier): string {
  if (isPlus243RecommendedStage(tier.stage)) {
    return `${tier.stage}단계`;
  }
  if (tier.stage <= 3) {
    return `${tier.stage}단계 (부족)`;
  }
  return `${tier.stage}단계 (과잉)`;
}

/** @deprecated use formatPlus243StageExplainPhrase */
export function formatTraitStageLead(tier: Plus243Tier): string {
  return formatPlus243StageExplainPhrase(tier);
}

/** 단계만 — 예: 현재 7단계 (과잉) */
export function formatCurrentStageStageOnlyLeadIn(tier: Plus243Tier): string {
  if (isPlus243RecommendedStage(tier.stage)) {
    return `현재 ${tier.stage}단계`;
  }
  if (tier.stage <= 3) {
    return `현재 ${tier.stage}단계 (부족)`;
  }
  return `현재 ${tier.stage}단계 (과잉)`;
}

/** 최초 단계 언급(점수 없음) — 예: 현재 7단계 (과잉) */
export function formatCurrentStageLeadIn(tier: Plus243Tier): string {
  return formatCurrentStageStageOnlyLeadIn(tier);
}

/** 상담 순서 등 — 자아 ID로 끝맺음: 현재 8단계 (과잉) · CP */
export function formatCurrentStageLeadInWithScaleId(
  scaleId: string,
  tier: Plus243Tier,
): string {
  return `${formatCurrentStageStageOnlyLeadIn(tier)} · ${scaleId}`;
}
