import { EGO_SCALE_PATTERN_ORDER } from '@/lib/egogram243Plus';
import type { EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';

export type EgogramContourKind = 'N' | 'inverted-N' | 'V' | 'M' | 'flat' | 'mixed';

const ORDER: EgoScaleId[] = EGO_SCALE_PATTERN_ORDER;

function raws(egogram: EgoOkScaleScore[]): number[] {
  const byId = Object.fromEntries(egogram.map((s) => [s.id, s.raw])) as Record<EgoScaleId, number>;
  return ORDER.map((id) => byId[id] ?? 0);
}

export function classifyEgogramContour(egogram: EgoOkScaleScore[]): EgogramContourKind {
  const [cp, np, a, fc, ac] = raws(egogram);
  const spread = Math.max(cp, np, a, fc, ac) - Math.min(cp, np, a, fc, ac);
  if (spread <= 6) return 'flat';

  const left = (cp + np) / 2;
  const mid = a;
  const right = (fc + ac) / 2;

  if (mid >= left && mid >= right && mid - Math.min(left, right) >= 4) return 'M';
  if (left >= mid && left >= right && left - Math.max(mid, right) >= 3) return 'N';
  if (right >= mid && right >= left && right - Math.max(mid, left) >= 3) return 'inverted-N';
  if (left <= mid && mid <= right && fc + ac >= cp + np + 4) return 'V';
  if (right <= mid && mid <= left && cp + np >= fc + ac + 4) return 'V';

  return 'mixed';
}

const CONTOUR_LABEL: Record<EgogramContourKind, string> = {
  N: 'N형(부모·규범 쪽 상단)',
  'inverted-N': '역N형(아이·감정 쪽 상단)',
  V: 'V형(양 끝·중앙 성인)',
  M: 'M형(성인 A 중심)',
  flat: '평탄형(다섯 척도 고른 편)',
  mixed: '복합형(뚜렷한 단일 곡선보다는 척도별 차이)',
};

const CONTOUR_SHORT_LABEL: Record<EgogramContourKind, string> = {
  N: 'N형',
  'inverted-N': '역N형',
  V: 'V형',
  M: 'M형',
  flat: '평탄형',
  mixed: '복합형',
};

const CONTOUR_BRIEF: Record<string, string> = {
  N형: '장점 — 규칙(CP)과 돌봄(NP)이 관계를 받쳐 줌, 단점 — 판단(A)이 늦어 결정을 미루거나 CP와 NP에서 양쪽을 다 맞추려다 흐지부지되기 쉬운 우유부단(N형) 이다.',
  역N형: '장점 — 자유(FC)와 감정 표현이 살아 추진력이 있음, 단점 — 규칙(CP)·돌봄(NP)이 약하면 아이 쪽으로 밀어붙이기 쉬운 하이파워(역N형) 이다.',
  V형: '장점 — 규칙(CP)·돌봄(NP)·자유(FC)·순응(AC)이 살아 역할 폭이 넓음, 단점 — 판단(A)이 흔들리면 양 끝 특성이 커지기 쉬운 V형 이다.',
  역V형: '장점 — 판단(A)이 중심을 잡아 일을 정리함, 단점 — 규칙(CP)·돌봄(NP)·자유(FC)·순응(AC) 양 끝이 낮으면 관계와 표현이 메마르기 쉬운 산형(역V형) 이다.',
  M형: '장점 — 판단(A)을 중심으로 밝게 조율하기 쉬움, 단점 — 규칙(CP)·돌봄(NP)·자유(FC)·순응(AC)이 낮으면 생각만 앞서기 쉬운 명랑낙관(M형) 이다.',
  평탄형: '장점 — 규칙(CP)·돌봄(NP)·판단(A)·자유(FC)·순응(AC)이 고르게 쓰여 치우침이 적음, 단점 — 뚜렷한 강점이 잘 안 보이기 쉬운 평탄형 이다.',
  복합형: '장점 — 규칙(CP)·돌봄(NP)·판단(A)·자유(FC)·순응(AC)의 차이를 따로 읽으면 실제 쓰임이 보임, 단점 — 한 형태로 단정하기 어려운 복합형 이다.',
};

/** 에너지 방향 줄 끝에 붙이는 짧은 형태명. 예: N형, V형 */
export function egogramContourShortLabel(egogram: EgoOkScaleScore[]): string {
  const [cp, np, a, fc, ac] = raws(egogram);
  const kind = classifyEgogramContour(egogram);
  if (kind === 'V') {
    const left = (cp + np) / 2;
    const right = (fc + ac) / 2;
    if (right <= a && a <= left && cp + np >= fc + ac + 4) return '역V형';
    return 'V형';
  }
  return CONTOUR_SHORT_LABEL[kind];
}

/** 형태명과 간결한 장단점. 예: N형: 장점 — …, 단점 — … */
export function egogramContourBrief(egogram: EgoOkScaleScore[]): string {
  const label = egogramContourShortLabel(egogram);
  const brief = CONTOUR_BRIEF[label] ?? CONTOUR_BRIEF['복합형'];
  return `${label}: ${brief}`;
}

export function buildEgogramContourSummary(egogram: EgoOkScaleScore[]): string {
  const kind = classifyEgogramContour(egogram);
  const label = CONTOUR_LABEL[kind];
  const peak = [...egogram].sort((a, b) => b.raw - a.raw)[0]!;
  const low = [...egogram].sort((a, b) => a.raw - b.raw)[0]!;
  return `그래프의 곡선은 ${label}에 가깝습니다. 상대적으로 ${peak.id} 에너지가 두드러지고 ${low.id} 에너지는 낮은 편이어, 일상에서는 ${peak.label} 쪽 행동이 먼저 드러나기 쉽습니다.`;
}
