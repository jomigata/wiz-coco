/**
 * 44형 「전체적으로 ○○ 형태의 사람입니다」 아래
 * — 형태 요약 한 문단 + (권장 벗어남 시) 실제 드러나는 특성 한 문단
 */
import type { CounselScaleRow } from '@/lib/egoOkPlus243CounselBrief';
import { pattern44FormTraitNarrativeLine } from '@/lib/egoOkPattern44Match';
import { buildPatternFormTypeOpening, resolvePatternFormDisplayName } from '@/lib/egoOkPatternStyleLead';
import type { EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';

const SCALE_GARLAND: Record<EgoScaleId, string> = {
  CP: 'CP 책임·원칙',
  NP: 'NP 돌봄·배려',
  A: 'A 이성·판단',
  FC: 'FC 감정·표현',
  AC: 'AC 순응·협조',
};

export type PatternFocal = { id: EgoScaleId; kind: 'deficit' | 'excess' };

/** 44 뱅크 basicPattern 등에서 핵심 척도·결핍/과잉 추출 */
export function parsePatternFormFocal(basicPattern: string): PatternFocal | null {
  const compact = basicPattern.replace(/\s+/g, '');
  const m = compact.match(/^(CP|NP|A|FC|AC)(결핍|과잉)/);
  if (m) {
    return { id: m[1] as EgoScaleId, kind: m[2] === '결핍' ? 'deficit' : 'excess' };
  }
  const spaced = basicPattern.match(/^(CP|NP|A|FC|AC)\s+(결핍|과잉)/);
  if (spaced) {
    return { id: spaced[1] as EgoScaleId, kind: spaced[2] === '결핍' ? 'deficit' : 'excess' };
  }
  return null;
}

function fallbackGarlandLines(formName: string, basicPattern: string): string[] {
  const focal = parsePatternFormFocal(basicPattern);
  if (!focal) {
    return [`「${formName}」은 검사 그래프에서 두드러지는 자아가 먼저 드러나는 형입니다.`];
  }
  const g = SCALE_GARLAND[focal.id];
  if (focal.kind === 'deficit') {
    return [`「${formName}」은 ${g} 쪽이 다른 축보다 부족해 막히거나 위축되어 보이기 쉽습니다.`];
  }
  return [`「${formName}」은 ${g} 쪽이 다른 축보다 과해 일상에서 먼저 튀어 보이기 쉽습니다.`];
}

function buildTraitNarrativeLine(formName: string, basicPattern: string): string | null {
  return pattern44FormTraitNarrativeLine(formName) ?? fallbackGarlandLines(formName, basicPattern)[0] ?? null;
}

const LOW_MANIFEST_SHORT: Record<EgoScaleId, string> = {
  CP: '책임감(CP) 약함',
  NP: '돌봄·정(NP) 약함',
  A: '판단·이성(A) 흐림',
  FC: '감정·표현(FC) 막힘',
  AC: '맞춤·협조(AC) 약함',
};

const HIGH_MANIFEST_SHORT: Record<EgoScaleId, string> = {
  CP: '책임감(CP) 과함',
  NP: '돌봄·정(NP) 과함',
  A: '판단·이성(A) 앞섬',
  FC: '감정·표현(FC) 과함',
  AC: '맞춤·협조(AC) 과함',
};

/** 권장(4~6) 밖일 때 형 이름과 다른 실제 특성 한 문장 */
export function buildFormActualEnergySupplement(
  formName: string,
  scales: readonly CounselScaleRow[],
): string | null {
  if (!scales.length) return null;
  if (scales.every((row) => row.action === 'hold')) return null;

  const lows = scales.filter((row) => row.action === 'raise' || row.action === 'raise-urgent');
  const highs = scales.filter((row) => row.action === 'lower' || row.action === 'lower-urgent');

  if (lows.length >= 5) {
    return `다만 검사상 에너지가 권장 구간을 벗어나 전반적으로 낮아, 「${formName}」 전형보다 실제로는 위축·무기력·에너지 부족이 먼저 드러나기 쉽습니다.`;
  }
  if (highs.length >= 5) {
    return `다만 검사상 에너지가 권장 구간을 벗어나 전반적으로 높아, 「${formName}」 전형보다 실제로는 과함·경직·압박이 먼저 드러나기 쉽습니다.`;
  }

  const parts: string[] = [];
  for (const row of lows) parts.push(LOW_MANIFEST_SHORT[row.id]);
  for (const row of highs) parts.push(HIGH_MANIFEST_SHORT[row.id]);

  if (!parts.length) return null;

  const list = parts.slice(0, 4).join(', ');
  return `다만 권장을 벗어난 에너지 때문에 「${formName}」 전형만으로는 부족하고, 실제로는 ${list} 등이 함께 느껴질 수 있습니다.`;
}

export type PatternFormDetailInput = {
  egogram: readonly EgoOkScaleScore[];
  basicPattern?: string;
  scales?: readonly CounselScaleRow[];
};

/** 44형 한줄일 때 — 형태 특징 + (해당 시) 실제 에너지 보탬 */
export function buildPatternFormDetailLines({
  egogram,
  basicPattern = '',
  scales = [],
}: PatternFormDetailInput): string[] {
  if (!buildPatternFormTypeOpening(egogram, basicPattern)) return [];
  if (!egogram.length) return [];

  const formName = resolvePatternFormDisplayName(egogram, basicPattern).trim();
  if (!formName) return [];

  const lines: string[] = [];
  const narrative = buildTraitNarrativeLine(formName, basicPattern.trim());
  if (narrative) lines.push(narrative);

  const actual = buildFormActualEnergySupplement(formName, scales);
  if (actual) lines.push(actual);

  return lines;
}