/**
 * 44형 「전체적으로 ○○ 형태의 사람입니다」 바로 아래 부가 설명
 * 1) 형태 스타일·특징 한 줄  2) 전체 에너지 대비 이 형이 드러나는 정도 (1~2문장)
 */
import {
  EGO_SCALE_PATTERN_ORDER,
  isPlus243RecommendedStage,
  rawScoreToPlus243Tier,
  type Plus243Letter,
  type Plus243Stage,
} from '@/lib/egogram243Plus';
import { egogramContourShortLabel } from '@/lib/egoOkEgogramContour';
import type { CounselScaleRow } from '@/lib/egoOkPlus243CounselBrief';
import {
  buildNineStageScaleProfile,
  formatPattern44DisplayName,
  lookupPattern44ByDisplayName,
  matchBestPattern44,
} from '@/lib/egoOkPattern44Match';
import {
  pickSalientStyleTraits,
  scorePatternStyleTraits,
} from '@/lib/egoOkPatternStyleRules';
import { buildPatternFormTypeOpening, resolvePatternFormDisplayName } from '@/lib/egoOkPatternStyleLead';
import { isDeficitStage, isExcessStage } from '@/lib/egogramManualNineStage';
import type { EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';

const SCALE_ROLE_KO: Record<EgoScaleId, string> = {
  CP: '책임·원칙',
  NP: '돌봄·배려',
  A: '이성·판단',
  FC: '감정·표현',
  AC: '순응·협조',
};

const LETTER_ORDER: Record<Plus243Letter, number> = { C: 0, B: 1, A: 2 };

function letterDistance(a: Plus243Letter, b: Plus243Letter): number {
  return Math.abs(LETTER_ORDER[a] - LETTER_ORDER[b]);
}

function stageRecord(egogram: readonly EgoOkScaleScore[]): Record<EgoScaleId, Plus243Stage> {
  return buildNineStageScaleProfile(egogram).stages;
}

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

function digestPatternSummary(summary: string): string {
  const cleaned = summary
    .replace(/\([A-Z]{2}[+\-]\)/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  const first = cleaned.split(/[./]/)[0]?.trim() ?? cleaned;
  if (first.length <= 96) return first;
  return `${first.slice(0, 93)}…`;
}

function joinTraitWords(egogram: readonly EgoOkScaleScore[], take = 2): string {
  const salient = pickSalientStyleTraits(scorePatternStyleTraits(egogram), 4);
  const words = salient.map((t) => t.word).filter(Boolean).slice(0, take);
  return words.join('·');
}

function allScalesRecommended(scales?: readonly CounselScaleRow[]): boolean {
  return Boolean(scales?.length === 5 && scales.every((row) => row.action === 'hold'));
}

type OverallEnergy = 'low' | 'recommended' | 'high' | 'mixed';

function overallEnergyKind(
  egogram: readonly EgoOkScaleScore[],
  scales?: readonly CounselScaleRow[],
): OverallEnergy {
  const stages = EGO_SCALE_PATTERN_ORDER.map((id) => stageRecord(egogram)[id]);
  const mean = stages.reduce((a, b) => a + b, 0) / stages.length;
  const spread = Math.max(...stages) - Math.min(...stages);
  if (allScalesRecommended(scales) && spread <= 3) return 'recommended';
  if (mean <= 3.4) return 'low';
  if (mean >= 6.6) return 'high';
  if (spread >= 4) return 'mixed';
  if (stages.every((s) => isPlus243RecommendedStage(s))) return 'recommended';
  return 'mixed';
}

function patternProfileFitRatio(egogram: readonly EgoOkScaleScore[], formName: string): number {
  const entry = lookupPattern44ByDisplayName(formName);
  if (!entry) return 0.65;
  const profile = buildNineStageScaleProfile(egogram);
  let match = 0;
  let total = 0;
  for (const id of EGO_SCALE_PATTERN_ORDER) {
    const exp = entry.levels[id]?.trim();
    if (exp === 'A' || exp === 'B' || exp === 'C') {
      total += 1;
      const actual = profile.letters[id];
      if (actual === exp) match += 1;
      else if (letterDistance(actual, exp) === 1) match += 0.45;
    }
  }
  if (total > 0) return match / total;
  const alt = matchBestPattern44(egogram);
  if (alt.name && formatPattern44DisplayName(alt.name) === formName) return 0.7;
  return 0.5;
}

/** 2번째 줄 — 형태가 가리키는 스타일·특징 */
function buildFormStyleLine(formName: string, egogram: readonly EgoOkScaleScore[]): string {
  const entry = lookupPattern44ByDisplayName(formName);
  if (entry?.summary?.trim()) {
    const digest = digestPatternSummary(entry.summary);
    return `「${formName}」은 ${digest} 특징을 가진 형태에 가깝습니다.`;
  }
  const traits = joinTraitWords(egogram, 3);
  if (traits) {
    return `「${formName}」은 전형적으로 ${traits}한 스타일이 두드러지는 형태입니다.`;
  }
  const contour = egogramContourShortLabel([...egogram]);
  return `「${formName}」은 ${contour !== '복합형' ? `${contour} ` : ''}그래프 결이 말해 주는 형태입니다.`;
}

function stageOf(
  egogram: readonly EgoOkScaleScore[],
  id: EgoScaleId,
  scales?: readonly CounselScaleRow[],
): Plus243Stage {
  return scales?.find((s) => s.id === id)?.stage ?? stageRecord(egogram)[id];
}

/** 3번째 줄(들) — 전체 에너지와 형태의 정합·왜곡 */
function buildFormEnergyLines(
  formName: string,
  egogram: readonly EgoOkScaleScore[],
  basicPattern: string,
  scales?: readonly CounselScaleRow[],
): string[] {
  const fit = patternProfileFitRatio(egogram, formName);
  const tone = overallEnergyKind(egogram, scales);
  const focal = parsePatternFormFocal(basicPattern.trim());
  const lines: string[] = [];

  if (fit >= 0.75) {
    if (tone === 'recommended') {
      lines.push(
        `지금 다섯 자아 에너지가 권장에 가깝고 형태와도 잘 맞아, 「${formName}」이 말하는 성격이 비교적 그대로 드러나기 쉽습니다.`,
      );
    } else if (tone === 'low') {
      lines.push(
        `형태는 「${formName}」이지만 전체 에너지가 낮아, 같은 형이라도 평소 기대보다 위축·막힌 쪽으로 더 강하게 보일 수 있습니다.`,
      );
    } else if (tone === 'high') {
      lines.push(
        `전체 에너지가 높은 편이라, 「${formName}」이라도 과하거나 날카롭게 비칠 수 있습니다.`,
      );
    } else {
      lines.push(
        `에너지 높낮이는 형태와 맞는 편이나 척도별 차이가 있어, 한 축만 유난히 튀어 다르게 느껴질 수 있습니다.`,
      );
    }
  } else if (fit < 0.45) {
    lines.push(
      `실제 에너지 그림은 「${formName}」 전형과 꽤 달라, 이름과 다르게 다른 형에 가깝게 비칠 수 있습니다.`,
    );
    if (tone === 'mixed') {
      lines.push(
        `척도마다 높낮이 차가 커서, 한 가지 형으로만 단정하기보다 에너지 차이를 함께 보는 것이 좋습니다.`,
      );
    }
  } else {
    lines.push(
      `에너지는 「${formName}」과 부분적으로만 맞아, 형태 이름대로 보이는 면과 어긋나는 축이 함께 섞일 수 있습니다.`,
    );
  }

  if (lines.length >= 2) return lines.slice(0, 2);

  if (focal) {
    const role = SCALE_ROLE_KO[focal.id];
    const stage = stageOf(egogram, focal.id, scales);
    if (focal.kind === 'deficit' && !isDeficitStage(stage) && allScalesRecommended(scales)) {
      lines.push(
        `${role}은 다른 자아보다 조금 낮아 이 이름이 붙었을 뿐, 실질적으로 크게 부족한 수준은 아닙니다.`,
      );
    } else if (focal.kind === 'excess' && !isExcessStage(stage) && allScalesRecommended(scales)) {
      lines.push(
        `${role}은 다른 자아보다 조금 높아 이 이름이 붙었을 뿐, 실질적으로 과한 수준은 아닙니다.`,
      );
    } else if (isDeficitStage(stage) && focal.kind === 'deficit') {
      lines.push(`특히 ${role} 에너지가 권장보다 낮아, 형태 특징이 일상에서 약하게 나올 수 있습니다.`);
    } else if (isExcessStage(stage) && focal.kind === 'excess') {
      lines.push(`특히 ${role} 에너지가 권장보다 높아, 형태 특징이 과하게 튀어 보일 수 있습니다.`);
    }
  }

  return lines.slice(0, 2);
}

export type PatternFormDetailInput = {
  egogram: readonly EgoOkScaleScore[];
  basicPattern?: string;
  scales?: readonly CounselScaleRow[];
};

/**
 * 44형 한줄일 때만 — [스타일 특징 1문장, 에너지 정합 1~2문장] (최대 3줄)
 */
export function buildPatternFormDetailLines({
  egogram,
  basicPattern = '',
  scales,
}: PatternFormDetailInput): string[] {
  if (!buildPatternFormTypeOpening(egogram, basicPattern)) return [];
  if (!egogram.length) return [];

  const formName = resolvePatternFormDisplayName(egogram, basicPattern).trim();
  if (!formName) return [];

  const styleLine = buildFormStyleLine(formName, egogram);
  const energyLines = buildFormEnergyLines(formName, egogram, basicPattern, scales);

  return [styleLine, ...energyLines].slice(0, 3);
}