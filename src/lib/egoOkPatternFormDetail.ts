/**
 * 44형 「전체적으로 ○○ 형태의 사람입니다」 아래 2·3번째 줄
 * — (2) 형태명 기본 특징 (3) B가 아닌 A/C 에너지일 때 전형이 흐려지는 점
 */
import {
  EGO_SCALE_PATTERN_ORDER,
  rawScoreToPlus243Tier,
  type Plus243Stage,
} from '@/lib/egogram243Plus';
import type { CounselScaleRow } from '@/lib/egoOkPlus243CounselBrief';
import { buildNineStageScaleProfile, pattern44FormTraitSentence } from '@/lib/egoOkPattern44Match';
import { buildPatternFormTypeOpening, resolvePatternFormDisplayName } from '@/lib/egoOkPatternStyleLead';
import type { EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';

const SCALE_ROLE_KO: Record<EgoScaleId, string> = {
  CP: '책임·원칙',
  NP: '돌봄·배려',
  A: '이성·판단',
  FC: '감정·표현',
  AC: '순응·협조',
};

const LOW_C_NOTE: Record<EgoScaleId, string> = {
  CP: '책임·원칙이 약해 보이거나 무절제로 읽힐 수 있고',
  NP: '돌봄·배려가 약해 관계가 차갑게 느껴질 수 있으며',
  A: '이성·판단이 흐려져 현실 감각이 약해질 수 있고',
  FC: '감정·표현이 막혀 위축·건조하게 보일 수 있으며',
  AC: '순응·협조가 약해 협력이 어색할 수 있고',
};

const HIGH_A_NOTE: Record<EgoScaleId, string> = {
  CP: '책임·원칙이 세져 통제·비판이 앞설 수 있고',
  NP: '돌봄·배려가 과해 부담을 줄 수 있으며',
  A: '이성·판단이 앞서 감정·관계를 놓치기 쉽고',
  FC: '감정·표현이 튀어 즉흥·충동이 커질 수 있으며',
  AC: '순응·협조가 과해 자기 목소리가 묻힐 수 있고',
};

function joinRoles(ids: EgoScaleId[]): string {
  return ids.map((id) => SCALE_ROLE_KO[id]).join('·');
}

function stageRecord(egogram: readonly EgoOkScaleScore[]): Record<EgoScaleId, Plus243Stage> {
  return Object.fromEntries(
    EGO_SCALE_PATTERN_ORDER.map((id) => {
      const raw = egogram.find((s) => s.id === id)?.raw ?? 0;
      return [id, rawScoreToPlus243Tier(raw).stage];
    }),
  ) as Record<EgoScaleId, Plus243Stage>;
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

function allScalesRecommended(scales?: readonly CounselScaleRow[]): boolean {
  return Boolean(scales?.length === 5 && scales.every((row) => row.action === 'hold'));
}

function buildTraitSentence(formName: string, basicPattern: string): string {
  const fromBank = pattern44FormTraitSentence(formName);
  if (fromBank) {
    const trimmed = fromBank.trim();
    if (/[.?!…]$/.test(trimmed) || /다$/.test(trimmed)) return trimmed;
    return `${trimmed}입니다.`;
  }

  const focal = parsePatternFormFocal(basicPattern);
  if (focal?.kind === 'deficit') {
    const role = SCALE_ROLE_KO[focal.id];
    return `「${formName}」의 기본 특징은 ${role}이 다른 축보다 부족해, 막히거나 위축되어 보이기 쉬운 유형입니다.`;
  }
  if (focal?.kind === 'excess') {
    const role = SCALE_ROLE_KO[focal.id];
    return `「${formName}」의 기본 특징은 ${role}이 다른 축보다 과해, 일상에서 먼저 튀어 보이기 쉬운 유형입니다.`;
  }
  return `「${formName}」은 이름이 가리키는 대로, 검사 그래프에서 두드러지는 자아 쪽 성향이 먼저 드러나는 유형입니다.`;
}

function polishIssuePhrase(text: string): string {
  return text.replace(/으며$/, '음').replace(/고$/, '음').replace(/음$/, '');
}

function buildBandCaveatSentence(
  formName: string,
  egogram: readonly EgoOkScaleScore[],
  basicPattern: string,
  scales?: readonly CounselScaleRow[],
): string {
  const { letters } = buildNineStageScaleProfile(egogram);
  const cIds = EGO_SCALE_PATTERN_ORDER.filter((id) => letters[id] === 'C');
  const aIds = EGO_SCALE_PATTERN_ORDER.filter((id) => letters[id] === 'A');
  const allB = EGO_SCALE_PATTERN_ORDER.every((id) => letters[id] === 'B');
  const allHold = allScalesRecommended(scales);
  const focal = parsePatternFormFocal(basicPattern);

  if (allB) {
    return `검사상 다섯 자아가 권장(B)에 가까워, 위에서 말한 「${formName}」의 특징이 비교적 그대로 드러날 수 있습니다.`;
  }

  if (allHold && cIds.length === 0 && aIds.length === 0 && focal?.kind === 'deficit') {
    const role = SCALE_ROLE_KO[focal.id];
    return `이런 특징을 가졌지만, 실제 에너지는 권장(B)에 가깝고 ${role}만 상대적으로 낮아, 전형적인 결핍만큼 크게 부족하진 않을 수 있습니다.`;
  }

  const bandBits: string[] = [];
  if (cIds.length) bandBits.push(`낮은(C)인 ${joinRoles(cIds)}`);
  if (aIds.length) bandBits.push(`높은(A)인 ${joinRoles(aIds)}`);

  const issueBits: string[] = [];
  for (const id of cIds.slice(0, 2)) {
    issueBits.push(polishIssuePhrase(LOW_C_NOTE[id]));
  }
  for (const id of aIds.slice(0, 2)) {
    issueBits.push(polishIssuePhrase(HIGH_A_NOTE[id]));
  }

  if (!bandBits.length) {
    const stages = stageRecord(egogram);
    const spread = Math.max(...EGO_SCALE_PATTERN_ORDER.map((id) => stages[id])) -
      Math.min(...EGO_SCALE_PATTERN_ORDER.map((id) => stages[id]));
    if (spread <= 2 && allHold) {
      return `에너지가 권장(B)에 가깝게 모여 있어, 「${formName}」의 특징이 대체로 잘 맞을 수 있습니다.`;
    }
    return `에너지 높낮이가 형태 이름과 어긋나면 「${formName}」의 전형적인 모습이 일부만 보일 수 있습니다.`;
  }

  const issueTail =
    issueBits.length > 0
      ? `${issueBits.join(', ')} 같은 어려움이 겹치기 쉽습니다.`
      : '낮은(C)·높은(A) 쪽 부작용을 함께 보는 것이 좋습니다.';

  return `이런 특징을 가졌지만, ${bandBits.join(', ')} 등 B가 아닌 구간 때문에 「${formName}」의 기본 모습이 모두 나타나지 않을 수 있으며, ${issueTail}`;
}

export type PatternFormDetailInput = {
  egogram: readonly EgoOkScaleScore[];
  basicPattern?: string;
  scales?: readonly CounselScaleRow[];
};

/** 44형 한줄일 때 2·3번째 문장 (최대 2줄) */
export function buildPatternFormDetailLines({
  egogram,
  basicPattern = '',
  scales,
}: PatternFormDetailInput): string[] {
  if (!buildPatternFormTypeOpening(egogram, basicPattern)) return [];
  if (!egogram.length) return [];

  const formName = resolvePatternFormDisplayName(egogram, basicPattern).trim();
  if (!formName) return [];

  return [
    buildTraitSentence(formName, basicPattern.trim()),
    buildBandCaveatSentence(formName, egogram, basicPattern.trim(), scales),
  ];
}