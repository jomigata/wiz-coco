/**
 * 44형 「전체적으로 ○○ 형태의 사람입니다」 아래
 * — 형태 기본 특성 1~2줄 + 상담에 꼭 필요한 주제(과잉·주의) 한 줄
 */
import type { CounselScaleRow, CounselTopic } from '@/lib/egoOkPlus243CounselBrief';
import { pattern44FormTraitBriefLines } from '@/lib/egoOkPattern44Match';
import { buildPatternFormTypeOpening, resolvePatternFormDisplayName } from '@/lib/egoOkPatternStyleLead';
import type { EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';

const SCALE_ROLE_KO: Record<EgoScaleId, string> = {
  CP: '책임·원칙',
  NP: '돌봄·배려',
  A: '이성·판단',
  FC: '감정·표현',
  AC: '순응·협조',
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

function fallbackTraitLines(formName: string, basicPattern: string): string[] {
  const focal = parsePatternFormFocal(basicPattern);
  if (focal?.kind === 'deficit') {
    const role = SCALE_ROLE_KO[focal.id];
    return [`「${formName}」은 ${role}이 다른 축보다 부족해 막히거나 위축되어 보이기 쉬운 유형입니다.`];
  }
  if (focal?.kind === 'excess') {
    const role = SCALE_ROLE_KO[focal.id];
    return [`「${formName}」은 ${role}이 다른 축보다 과해 일상에서 먼저 튀어 보이기 쉬운 유형입니다.`];
  }
  return [`「${formName}」은 검사 그래프에서 두드러지는 성향이 먼저 드러나는 유형입니다.`];
}

function buildTraitLines(formName: string, basicPattern: string): string[] {
  const fromBank = pattern44FormTraitBriefLines(formName);
  if (fromBank.length) return fromBank.slice(0, 2);
  return fallbackTraitLines(formName, basicPattern);
}

const COUNSEL_EXCESS_CAUTION_KO: Record<EgoScaleId, string> = {
  CP: '통제·비판이 앞설 수 있음',
  NP: '과한 돌봄·부담',
  A: '머리가 앞서 감정·관계를 놓치기 쉬움',
  FC: '즉흥·충동으로 관계가 흔들릴 수 있음',
  AC: '맞추기만 해 자기 욕구가 묻힐 수 있음',
};

const COUNSEL_DEFICIT_URGENT_KO: Record<EgoScaleId, string> = {
  CP: '규칙·책임이 매우 낮음',
  NP: '돌봄·배려가 매우 낮음',
  A: '판단·계획이 매우 낮음',
  FC: '표현·즐거움이 매우 낮음',
  AC: '협조·맞춤이 매우 낮음',
};

const COUNSEL_PAIR_TOPIC_CAUTION: Record<string, string> = {
  '성인 자아(A)로 조율하기': '성인 자아 조율(머리와 감정의 균형)',
  '규칙·책임(CP)과 돌봄·격려(NP)의 균형': '규칙과 돌봄의 균형',
  '표현·즐거움(FC)과 배려·맞춤(AC)의 균형': '표현과 맞춤의 균형',
};

const LOWER_TOPIC_SCALE: [string, EgoScaleId][] = [
  ['규칙·책임', 'CP'],
  ['돌봄·격려', 'NP'],
  ['생각·판단', 'A'],
  ['표현·즐거움', 'FC'],
  ['배려·맞춤', 'AC'],
];

const RAISE_TOPIC_SCALE: [string, EgoScaleId][] = [...LOWER_TOPIC_SCALE];

/** 상담에 꼭 필요한 주제 — 과잉·주의를 한 문장으로 */
export function summarizeCounselAttentionFromTopics(
  topics: readonly CounselTopic[],
  scales: readonly CounselScaleRow[],
): string {
  const bits: string[] = [];

  for (const row of scales) {
    if (row.action === 'lower' || row.action === 'lower-urgent') {
      bits.push(COUNSEL_EXCESS_CAUTION_KO[row.id]);
    } else if (row.action === 'raise-urgent') {
      bits.push(COUNSEL_DEFICIT_URGENT_KO[row.id]);
    }
  }

  for (const topic of topics) {
    if (topic.title.includes('내리기')) {
      for (const [hint, id] of LOWER_TOPIC_SCALE) {
        if (topic.title.includes(hint)) bits.push(COUNSEL_EXCESS_CAUTION_KO[id]);
      }
      continue;
    }
    if (topic.title.includes('키우기')) {
      for (const [hint, id] of RAISE_TOPIC_SCALE) {
        if (topic.title.includes(hint)) bits.push(COUNSEL_DEFICIT_URGENT_KO[id]);
      }
      continue;
    }
    const mapped = COUNSEL_PAIR_TOPIC_CAUTION[topic.title];
    if (mapped) bits.push(mapped);
  }

  const unique = Array.from(new Set(bits.filter(Boolean)));
  if (!unique.length) {
    return '상담에 꼭 필요한 주제 기준으로 뚜렷한 과잉·주의 포인트는 많지 않아, 권장 구간을 유지하며 맞추면 됩니다.';
  }
  if (unique.length === 1) {
    return `상담 주제에서 함께 볼 과잉·주의는 ${unique[0]}입니다.`;
  }
  return `상담 주제에서 함께 볼 과잉·주의는 ${unique.slice(0, 4).join(', ')} 등입니다.`;
}

export type PatternFormDetailInput = {
  egogram: readonly EgoOkScaleScore[];
  basicPattern?: string;
  scales?: readonly CounselScaleRow[];
  topics?: readonly CounselTopic[];
};

/** 44형 한줄일 때 — 기본 특성 + 상담 과잉·주의 요약 */
export function buildPatternFormDetailLines({
  egogram,
  basicPattern = '',
  scales = [],
  topics = [],
}: PatternFormDetailInput): string[] {
  if (!buildPatternFormTypeOpening(egogram, basicPattern)) return [];
  if (!egogram.length) return [];

  const formName = resolvePatternFormDisplayName(egogram, basicPattern).trim();
  if (!formName) return [];

  const traitLines = buildTraitLines(formName, basicPattern.trim());
  const counselLine = summarizeCounselAttentionFromTopics(topics, scales);

  return [...traitLines.slice(0, 2), counselLine];
}