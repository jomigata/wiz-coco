import { EGO_ENERGY_DISPLAY_NAMES } from '@/lib/egogramEnergyStageComments';
import {
  EGO_SCALE_PATTERN_ORDER,
  formatCurrentStageLeadIn,
  plus243StageBand,
  plus243StageBandLabel,
  rawScoreToPlus243Tier,
  type Plus243ScaleEntry,
  type Plus243Stage,
  type Plus243Tier,
} from '@/lib/egogram243Plus';
import {
  buildManualNineStageInsight,
  buildPlus243StageGuidance,
  buildSelfHelpTherapyScalePlan,
  bothDeficitRaisePriorityLine,
  getManualNineStageBlock,
  type EgogramStageMap,
  type ManualNineStageInsight,
  type SelfHelpTherapyScalePlan,
} from '@/lib/egogramManualNineStage';
import { aggregateScaleCriteria } from '@/lib/egoOkItemScaleCriteria';
import {
  classifyEgogramNegativePct,
  EGOGRAM_NEGATIVE_RECOMMENDED_MAX_PCT,
  egogramPolarityBandChipCopy,
  formatNegativePctGapFromRecommended,
} from '@/lib/egoOkEgogramPolarity';
import { formatScaleIdWithExactStage } from '@/lib/egoOkPlus243StageWording';
import { formatEgogramPoleSharePhrase } from '@/lib/egoOkLikertInterpretation';
import type { EgoOkScaleScore, EgoScaleId, OkScaleId } from '@/lib/egoOkScoring';

/**
 * 상담 문안: 「경계」 대신 선 긋기·거절·거리두기·자기 보호·과하지 않은지 등 사용.
 * @see docs/internal-materials/ego-ok/counselor-copy-wording-ko.md
 */

/** 이고 긍·부 5~25 → 243+ 9단계 환산(10~50 척도에 선형 대응) */
export function egoSubscaleRawToPlus243Tier(subRaw: number) {
  const mapped = Math.max(10, Math.min(50, Math.round(subRaw) * 2));
  return rawScoreToPlus243Tier(mapped);
}

function pushUnique(lines: string[], seen: Set<string>, line: string) {
  const t = line.trim();
  if (!t || seen.has(t)) return;
  seen.add(t);
  lines.push(t);
}

/** 요약 첫 줄(현재 N단계 - B) 다음 — 단계 lead-in·척도 접두 중복 제거 */
function manualTraitLineForOverview(scaleId: EgoScaleId, manual: ManualNineStageInsight): string {
  const lead = formatCurrentStageLeadIn(manual.tier);
  const stageLead = formatScaleIdWithExactStage(scaleId, manual.tier.stage);
  let text = manual.trait.trim();
  if (text.startsWith(`${stageLead} `)) {
    return text;
  }
  const legacyPatternLead = `${manual.tier.letter} (${manual.tier.stage}단계)`;
  if (text.startsWith(`${legacyPatternLead} `)) {
    return `${stageLead} ${text.slice(legacyPatternLead.length + 1)}`;
  }
  if (text.startsWith(`${lead}. `)) {
    text = text.slice(lead.length + 2);
  } else if (text.startsWith(`${lead}.`)) {
    text = text.slice(lead.length + 1).trim();
  }
  const scalePrefix = `${scaleId}가 `;
  if (text.startsWith(scalePrefix)) {
    text = text.slice(scalePrefix.length);
  }
  return text;
}

export function buildEgoScaleTraitBullets(
  scaleId: EgoScaleId,
  scale: EgoOkScaleScore,
  entry: Plus243ScaleEntry,
  posItemNos: number[],
  negItemNos: number[],
  posTier: Plus243Tier,
  negTier: Plus243Tier,
  stages?: EgogramStageMap,
): string[] {
  const lines: string[] = [];
  const seen = new Set<string>();
  const name = EGO_ENERGY_DISPLAY_NAMES[scaleId];
  const band = plus243StageBand(entry.tier.stage);

  pushUnique(
    lines,
    seen,
    `이번 검사 — ${scaleId}(${name}): ${entry.tier.stage}단계 · 척도 합 ${scale.raw}점 (243+ 9단계 척도).`,
  );
  pushUnique(
    lines,
    seen,
    `긍정 ${posTier.stage}단계 · 부정 ${negTier.stage}단계 · 5단계 ${scale.fiveLevel} · 에너지 ${plus243StageBandLabel(band)}.`,
  );
  pushUnique(lines, seen, formatCurrentStageLeadIn(entry.tier));

  const pos = scale.positiveRaw;
  const neg = scale.negativeRaw;
  const posPct = Math.round((pos / 25) * 100);
  const negPct = Math.round((neg / 25) * 100);
  if (posPct > negPct + 8) {
    pushUnique(lines, seen, `긍정 응답이 부정보다 두드러져 ${scaleId}의 밝은·건설적 면이 상대적으로 강합니다.`);
  } else if (negPct > posPct + 8) {
    pushUnique(lines, seen, `부정 응답이 긍정보다 높아 ${scaleId}에서 주의·비판·제약 쪽 자아상이 상대적으로 강합니다.`);
  } else {
    pushUnique(lines, seen, `긍정·부정이 비슷한 편이라 ${scaleId} 에너지의 양면을 함께 살펴볼 필요가 있습니다.`);
  }

  const manualRole = band === 'normal' ? 'inRange' : band === 'deficit' ? 'low' : 'peak';
  const manual = buildManualNineStageInsight(scaleId, scale.raw, manualRole, stages);
  pushUnique(lines, seen, manual.trait);
  if (manual.strengths[0]) pushUnique(lines, seen, `강점: ${manual.strengths[0]}`);
  if (manual.cautions[0]) pushUnique(lines, seen, `주의: ${manual.cautions[0]}`);

  for (const hint of buildPlus243StageGuidance(scaleId, entry.tier.stage, stages).slice(0, 2)) {
    pushUnique(lines, seen, hint);
  }

  const posCrit = aggregateScaleCriteria(posItemNos);
  const negCrit = aggregateScaleCriteria(negItemNos);
  for (const line of [...posCrit.criteriaLines.slice(0, 2), ...negCrit.criteriaLines.slice(0, 2)]) {
    pushUnique(lines, seen, line);
  }
  const tip = posCrit.tipLines[0] ?? negCrit.tipLines[0];
  if (tip) pushUnique(lines, seen, `활용: ${tip}`);

  return lines.slice(0, 10);
}

export function buildOkPairTraitBullets(
  polePositive: { id: OkScaleId; raw: number; label: string },
  poleNegative: { id: OkScaleId; raw: number; label: string },
  posItemNos: number[],
  negItemNos: number[],
  axisLabel: string,
  lifePositionKind: string,
): string[] {
  const lines: string[] = [];
  const seen = new Set<string>();
  const plusTier = rawScoreToPlus243Tier(polePositive.raw);
  const minusTier = rawScoreToPlus243Tier(poleNegative.raw);

  pushUnique(
    lines,
    seen,
    `이번 검사 — ${axisLabel}: ${polePositive.id} ${plusTier.label}(${polePositive.raw}점) · ${poleNegative.id} ${minusTier.label}(${poleNegative.raw}점).`,
  );
  pushUnique(
    lines,
    seen,
    `인생태도 ${lifePositionKind} 맥락에서 ${axisLabel} 양극 차이 ${polePositive.raw - poleNegative.raw >= 0 ? '+' : ''}${polePositive.raw - poleNegative.raw}점.`,
  );

  const diff = polePositive.raw - poleNegative.raw;
  if (diff >= 7) {
    pushUnique(lines, seen, `${polePositive.label} 쪽이 ${poleNegative.label}보다 뚜렷해 자기·타인에 대한 긍정적 태도가 우세합니다.`);
  } else if (diff <= -7) {
    pushUnique(lines, seen, `${poleNegative.label} 쪽이 더 높아 불안·회피·자기비하 등 부정 극성이 상대적으로 강합니다.`);
  } else {
    pushUnique(lines, seen, `${axisLabel} 양극이 고르거나 엇비슷해 상황에 따라 태도가 달라질 여지가 큽니다.`);
  }

  const posCrit = aggregateScaleCriteria(posItemNos);
  const negCrit = aggregateScaleCriteria(negItemNos);
  for (const line of [...posCrit.criteriaLines.slice(0, 2), ...negCrit.criteriaLines.slice(0, 2)]) {
    pushUnique(lines, seen, line);
  }
  const tip = posCrit.tipLines[0] ?? negCrit.tipLines[0];
  if (tip) pushUnique(lines, seen, `활용: ${tip}`);

  return lines.slice(0, 9);
}

export function scaleDisplayMiddle(scaleId: EgoScaleId): string {
  const name = EGO_ENERGY_DISPLAY_NAMES[scaleId];
  return `${scaleId} · ${name}`;
}

type EgoScaleOverviewStaticBlock = { title: string; lines: readonly string[] };

/** 부정성 탭 자아별 카드 — 예전 자아 탭 「긍·부 읽기」 본문 */
export const EGO_POLARITY_READING_TRAITS: Record<
  EgoScaleId,
  { positive: string; negative: string }
> = {
  CP: {
    positive: 'CP(긍정): 목표·책임·원칙·규범·완결성. 건설적 자기관리·신뢰·시민의식.',
    negative: 'CP(부정): 비판·통제·경직·방어·분노. 권위·간섭·수용 거부·좌절 시 폭발.',
  },
  NP: {
    positive: 'NP(긍정): 배려·도움·온화·헌신. 관계를 따뜻하게 유지하려는 면.',
    negative:
      'NP(부정): 방임·냉정·인정 부족. 감정 거리두기·돌봄 회피. 예: 상대 감정에 「그건 네 문제」로 거리를 두는 말.',
  },
  A: {
    positive: 'A(긍정): 경청·합리·결단·계획. 사실 기반 문제 해결.',
    negative:
      'A(부정): 일관성 부족·즉흥·주관. 그때그때 반응·신뢰 저하. 예: 근거 없이 「그냥 느낌이 그래서」로 결론을 바꾸는 경우.',
  },
  FC: {
    positive: 'FC(긍정): 개방·창조·적극·직감. 활력·유머·창의.',
    negative:
      'FC(부정): 억압·폐쇄·무책임 충동. 스트레스 누적·반동 행동. 예: 평소 참다가 술·충동 구매·갑작스런 화로 새는 경우.',
  },
  AC: {
    positive: 'AC(긍정): 협력·경청·규칙 준수. 관계 조율·팀워크.',
    negative:
      'AC(부정): 죄책감·자기속박·열등감·적대. 내적 압박·과민. 예: 작은 지적에도 「나는 부족하다」로 받아들이는 경우.',
  },
};

export function egoPolarityReadingSectionTitle(scaleId: EgoScaleId): string {
  return `${scaleId}(긍정) · ${scaleId}(부정) 읽기`;
}

function isPolarityReadingBlockTitle(scaleId: EgoScaleId, title: string): boolean {
  return title === egoPolarityReadingSectionTitle(scaleId);
}

/** 상담사 관심 축 — 척도별 고정 달락(긍·부 읽기는 부정성 탭으로 이동) */
const EGO_SCALE_OVERVIEW_STATIC: Record<EgoScaleId, readonly EgoScaleOverviewStaticBlock[]> = {
  CP: [
    {
      title: '특성',
      lines: ['비판적 부모(CP)는 가치·규범·책임·도덕을 대표하는 부모 자아입니다.'],
    },
    {
      title: '상담 포인트',
      lines: [
        '「규칙」이 나에게도 똑같이 적용되는지, 남에게만 요구되는지부터 짚어 보세요. 예: 본인은 「바빠서 어쩔 수 없다」고 넘기면서 타인 지각만 공개적으로 꾸짖는 경우.',
        '비판·통제가 일상에 자주 나오는지 확인하세요. 예: 회의에서 실수를 집어 주거나, 집에서 「해야 한다」가 반복되는 경우.',
        '짜증·분노 직전에 몸과 말이 어떻게 반응하는지 함께 짚어 보세요. 예: 한숨·꾸짖음 직후 「어쩔 수 없이 한 말」로 정당화하는 패턴.',
      ],
    },
    {
      title: '연계 이고그램간의 관계',
      lines: [],
    },
  ],
  NP: [
    {
      title: '특성',
      lines: ['양육적 부모(NP)는 돌봄·공감·격려·보호·헌신을 뜻합니다.'],
    },
    {
      title: '상담 포인트',
      lines: [
        '돌봄·격려가 잘 나오는지, 거절하기 어렵고 부담이 쌓이지 않는지 함께 보세요. 예: 도와 달라는 말에 거절하지 못해 본인 일정이 밀리는 경우.',
        '칭찬·인정 표현이 관계에 실제로 도달하는지 확인하세요. 예: 「잘했어」라고 말했지만 바로 다음 주제로 넘어가 상대가 무뎌지는 경우.',
        '과한 책임감으로 스스로를 태우지 않는지 봅니다. 예: 상대 감정까지 전부 내 책임이라 느껴 쉬지 못하는 경우.',
      ],
    },
    {
      title: '연계 이고그램간의 관계',
      lines: [],
    },
  ],
  A: [
    {
      title: '특성',
      lines: ['어른 자아(A)는 이성·합리·판단·계획·사실 수집을 뜻합니다.'],
    },
    {
      title: '상담 포인트',
      lines: [
        '감정과 분리해 사실을 모아 판단하는지, 결정이 흔들리지 않는지 확인하세요. 예: 같은 문제를 어제와 오늘 다르게 결론 내리는 경우.',
        '말하기 전에 근거·선택지를 한 번 정리하는지 봅니다. 예: 「그냥 느낌이 그래서」만 반복하고 기록·사실 확인은 생략하는 경우.',
        '충동적 즉흥 결정 뒤 후회가 반복되지 않는지 짚습니다. 예: 당일 기분에 따라 약속·계획을 바꾸고 나중에 신뢰가 깎이는 경우.',
      ],
    },
    {
      title: '연계 이고그램간의 관계',
      lines: [],
    },
  ],
  FC: [
    {
      title: '특성',
      lines: ['자유로운 아이(FC)는 창의·직감·놀이·자발·감정 표현을 뜻합니다.'],
    },
    {
      title: '상담 포인트',
      lines: [
        '즐거움·새로움을 받아들이는 편인지, 충동적으로 약속을 바꾸지 않는지 보세요. 예: 재미있어 보여 바로 결정했다가 일정을 미루는 경우.',
        '스트레스를 억누르다 한꺼번에 터지지 않는지 확인하세요. 예: 평소 참다가 유희·소비·말다툼으로 풀는 경우.',
        '창의적 아이디어를 실행으로 이어가는지, 시작만 반복하지 않는지 봅니다. 예: 새 프로젝트는 많지만 마무리가 적은 경우.',
      ],
    },
    {
      title: '연계 이고그램간의 관계',
      lines: [],
    },
  ],
  AC: [
    {
      title: '특성',
      lines: ['순응하는 아이(AC)는 협조·타협·규칙 준수·타인 기대 부응을 뜻합니다.'],
    },
    {
      title: '상담 포인트',
      lines: [
        '「착한 사람」 역할에 얽매이거나, 거절 뒤 오래 자책·불안하지 않는지 보세요. 예: 거절한 뒤 「내가 나쁘다」며 며칠 동안 마음이 무거운 경우.',
        '타인 기대에 맞추느라 본인 의견이 묻히지 않는지 짚습니다. 예: 회의에서 먼저 동의하고 나중에 속으로 불만을 품는 경우.',
        '작은 지적에도 과하게 낙심하지 않는지 확인하세요. 예: 피드백 한마디에 하루 종일 위축되는 경우.',
      ],
    },
    {
      title: '연계 이고그램간의 관계',
      lines: [],
    },
  ],
};

export type EgogramLinkageRow = {
  peerId: EgoScaleId;
  peerStage: Plus243Stage;
  selfStage: Plus243Stage;
  /** 지금 두 이고그램이 어떤 관계인지 */
  now: string;
  /** 9단계면 빈 문자열(상승 가정 생략) */
  ifSelfRises: string;
  /** 1단계면 빈 문자열(하강 가정 생략) */
  ifSelfFalls: string;
  /** 현재 설명에 주의·관심 포인트가 있는지 */
  nowCaution: boolean;
  /** 상승 가정 설명에 주의·관심 포인트가 있는지 */
  ifSelfRisesCaution: boolean;
  /** 하강 가정 설명에 주의·관심 포인트가 있는지 */
  ifSelfFallsCaution: boolean;
};

export type EgogramLinkageCounselItem = {
  peerId: EgoScaleId;
  /** 부정적으로 스며들 수 있는 영향 */
  impact: string;
  counsel: string;
  /** 주의사항 긴급도 — 추천 상담 순서 정렬용 */
  priority: number;
  /** 추천 순서 한 줄 타이틀 */
  shortTitle: string;
};

export type EgogramLinkageCounselOrderStep = {
  peerId: EgoScaleId;
  shortTitle: string;
};

const LINKAGE_ORDER_MARKERS = ['①', '②', '③', '④'] as const;

export function linkageCounselOrderMarker(index: number): string {
  return LINKAGE_ORDER_MARKERS[index] ?? '·';
}

export type EgoScaleOverviewBlock = {
  title: string;
  lines: string[];
  linkageCounsel?: {
    selfId: EgoScaleId;
    items: EgogramLinkageCounselItem[];
    recommendedOrder: EgogramLinkageCounselOrderStep[];
  };
  /** 자율치료 탭과 동일 — CP~AC 요약 ④번 블록 */
  selfHelpPlan?: SelfHelpTherapyScalePlan;
};

export type EgoScaleOverviewContent = {
  blocks: EgoScaleOverviewBlock[];
};

const LINKAGE_BAND_LO = 4;
const LINKAGE_BAND_HI = 6;

/**
 * 1~9단계 특징. 4~6은 긍정 유지, 1~3은 C패턴의 낮은 부정, 7~9는 A패턴의 높은 부정.
 */
const LINKAGE_STAGE_TRAIT: Record<EgoScaleId, readonly string[]> = {
  CP: [
    '규칙과 책임이 거의 없고, 규범을 스스로나 상대에게 요구하지 않아 흐릿합니다.',
    '원칙이 매우 약하고, 해야 할 규칙을 잘 세우지 않습니다.',
    '권장 구간에 가장 가깝지만, 책임과 원칙보다 규칙이 느슨한 면이 나타납니다.',
    '책임과 원칙, 규범을 지키려는 면을 유지합니다.',
    '책임과 원칙, 규범을 지키려는 면을 유지합니다.',
    '책임과 원칙, 규범을 지키려는 면을 유지합니다.',
    '에너지가 높아 비판과 통제가 나타나며, 규칙으로 상대를 끌려 합니다.',
    '비판과 통제가 더 또렷하고, 상대의 말을 누르려는 면이 지속됩니다.',
    '가장 높은 에너지로 비판과 통제가 경직되고, 규범을 강요하기 쉽습니다.',
  ],
  NP: [
    '배려와 격려가 거의 없고, 냉정하고 돌봄이 비어 방임에 가깝습니다.',
    '돌봄이 매우 약하고, 감정을 멀리하며 챙겨 주지 않는 면이 있습니다.',
    '권장 구간에 가장 가깝지만, 배려와 격려보다 냉정하고 돌봄이 부족한 면이 나타납니다.',
    '배려와 격려로 따뜻하게 돌보는 면을 유지합니다.',
    '배려와 격려로 따뜻하게 돌보는 면을 유지합니다.',
    '배려와 격려로 따뜻하게 돌보는 면을 유지합니다.',
    '에너지가 높아 과하게 챙기고 거절하지 못하며, 상대 일을 대신하려 합니다.',
    '과보호와 과잉 개입이 더 또렷하고, 거절하지 못한 채 상대의 일을 대신하려는 면이 지속됩니다.',
    '가장 높은 에너지로 과보호가 크고, 거절이 거의 없으며 상대의 자주성을 빼앗기 쉽습니다.',
  ],
  A: [
    '사실 판단과 계획이 거의 없고, 그때그때 반응해 일관성이 매우 약합니다.',
    '합리적인 계획이 매우 약하고, 근거보다 느낌으로 결정하는 면이 있습니다.',
    '권장 구간에 가장 가깝지만, 사실을 모아 계획하기보다 즉흥적이고 일관성이 부족한 면이 나타납니다.',
    '사실을 듣고 합리적으로 계획하는 면을 유지합니다.',
    '사실을 듣고 합리적으로 계획하는 면을 유지합니다.',
    '사실을 듣고 합리적으로 계획하는 면을 유지합니다.',
    '에너지가 높아 논리만 앞세워 관계가 차가워지며, 판단으로 상대를 밀어붙이려 합니다.',
    '사실과 효율만 더 또렷하고, 감정과 관계를 뒤로 두는 면이 지속됩니다.',
    '가장 높은 에너지로 판단이 기계적으로 굳고, 상대에게 차갑게 느껴지기 쉽습니다.',
  ],
  FC: [
    '자발적인 표현과 놀이가 거의 없고, 생활이 닫혀 위축이 큽니다.',
    '즐거움과 표현이 매우 약하고, 마음을 잘 열지 않습니다.',
    '권장 구간에 가장 가깝지만, 자발적인 표현보다 닫히고 위축되는 면이 나타납니다.',
    '자발적으로 표현하고 창의적인 면을 유지합니다.',
    '자발적으로 표현하고 창의적인 면을 유지합니다.',
    '자발적으로 표현하고 창의적인 면을 유지합니다.',
    '에너지가 높아 충동과 자기중심이 나타나며, 즉흥으로 상대를 끌려 합니다.',
    '충동과 무책임이 더 또렷하고, 약속과 규칙을 미루는 면이 지속됩니다.',
    '가장 높은 에너지로 제멋대로인 면이 크고, 상대의 기대를 밀치기 쉽습니다.',
  ],
  AC: [
    '협력과 경청이 거의 없고, 맞추기보다 자기 쪽만 남아 관계가 잘 이어지지 않습니다.',
    '협조가 매우 약하고, 상대 기대를 살피지 않는 면이 있습니다.',
    '권장 구간에 가장 가깝지만, 협력과 경청보다 협조가 약하고 불안으로 새는 면이 나타납니다.',
    '협력하고 경청하며 규칙을 지키는 면을 유지합니다.',
    '협력하고 경청하며 규칙을 지키는 면을 유지합니다.',
    '협력하고 경청하며 규칙을 지키는 면을 유지합니다.',
    '에너지가 높아 죄책과 자기속박이 나타나며, 맞추는 쪽으로 상대를 끌려 합니다.',
    '죄책과 과한 순응이 더 또렷하고, 자기 욕구를 더 묶는 면이 지속됩니다.',
    '가장 높은 에너지로 자기속박이 크고, 작은 지적에도 부족함으로 받아들이기 쉽습니다.',
  ],
};

/** 7~9단계 과잉 — 두 자아를 한 문장에 붙일 때 쓰는 중간 절(앞에 자아 라벨, 뒤에 「으며」 등 연결) */
const LINKAGE_EXCESS_CORE: Record<EgoScaleId, readonly [string, string, string]> = {
  CP: [
    '비판과 통제가 나타나 규칙으로 상대를 끌려 하고',
    '비판과 통제가 더 또렷해 상대의 말을 누르려 하고',
    '비판과 통제가 경직되어 규범을 강요하려 하고',
  ],
  NP: [
    '과하게 챙기고 거절하지 못해 상대 일을 대신하려 하고',
    '과보호와 과잉 개입이 커져 상대의 일을 대신하려 하고',
    '과보호가 커져 거절 없이 상대 자주성을 빼앗으려 하고',
  ],
  A: [
    '논리만 앞세워 관계가 차가워지며 판단으로 상대를 밀어붙이려 하고',
    '사실과 효율만 앞세워 감정·관계를 뒤로 미루려 하고',
    '판단이 기계적으로 굳어 상대에게 차갑게 느껴지려 하고',
  ],
  FC: [
    '충동과 자기중심이 나타나 즉흥으로 상대를 끌려 하고',
    '충동과 무책임이 커져 약속·규칙을 미루려 하고',
    '제멋대로인 면이 커져 상대의 기대를 밀치려 하고',
  ],
  AC: [
    '죄책과 자기속박이 나타나 맞추는 쪽으로 상대를 끌려 하고',
    '죄책과 과한 순응이 커져 자기 욕구를 더 묶으려 하고',
    '자기속박이 커져 작은 지적도 부족함으로 받아들이려 하고',
  ],
};

function linkageExcessCoreClause(id: EgoScaleId, stage: number): string {
  if (stage < 7 || stage > 9) return linkageStageTrait(id, stage);
  return LINKAGE_EXCESS_CORE[id][stage - 7];
}

function linkageDualExcessBody(
  selfId: EgoScaleId,
  selfStage: number,
  peerId: EgoScaleId,
  peerStage: number,
): string {
  const selfCore = linkageExcessCoreClause(selfId, selfStage);
  const peerCore = linkageExcessCoreClause(peerId, peerStage).replace(/하고$/, '하며');
  return `에너지가 높아 ${selfId}는 ${selfCore}, ${peerId}는 ${peerCore} 서로에게 그 영향이 겹칠 수 있습니다.`;
}

/** CP·AC 둘 다 과잉 — 지금 상태 주의와 같은 겹침·폭발 패턴 (연계 주의 본문 뒤) */
function linkageCpAcDualExcessOverlapCaution(selfId: EgoScaleId, peerId: EgoScaleId): string {
  const pair = selfId === 'CP' && peerId === 'AC';
  const pairRev = selfId === 'AC' && peerId === 'CP';
  if (!pair && !pairRev) return '';
  return ' 비판·맞춤이 겹치면 참다가 한때 감정·반응이 크게 터질 수 있습니다.';
}

/** 권장 구간 연계 조언 — 탭 자아·상대 자아 쌍별 상황 예 (괄호) */
const LINKAGE_BALANCED_SITUATION_EXAMPLE: Record<string, string> = {
  'CP|NP': '잔소리·규칙과 배려·걱정이 동시에 나올 때',
  'CP|A': '비판·원칙과 판단·설명만 나올 때',
  'CP|FC': '지적·규칙과 농담·즉흥이 겹칠 때',
  'CP|AC': '해야 한다와 맞추기·사과가 겹칠 때',
  'NP|CP': '챙김·걱정과 잔소리·규칙이 겹칠 때',
  'NP|A': '돌봄과 차분한 판단만 나올 때',
  'NP|FC': '챙기려다 놀이·즉흥이 튀어나올 때',
  'NP|AC': '도움·배려와 맞추기·참기가 겹칠 때',
  'A|CP': '설명·판단과 비판·통제가 겹칠 때',
  'A|NP': '논리·계획과 감정·돌봄이 겹칠 때',
  'A|FC': '이성·계획과 즉흥·놀이가 겹칠 때',
  'A|AC': '판단·정리와 맞추기·수동이 겹칠 때',
  'FC|CP': '놀이·즉흥과 잔소리·규칙이 겹칠 때',
  'FC|NP': '즉흥·표현과 과한 걱정·챙김이 겹칠 때',
  'FC|A': '즉흥과 냉정한 판단만 나올 때',
  'FC|AC': '자유로운 표현과 맞추기·참기가 겹칠 때',
  'AC|CP': '맞추기·순응과 비판·규칙이 겹칠 때',
  'AC|NP': '참기·협력과 과한 돌봄이 겹칠 때',
  'AC|A': '맞추기와 논리·설명만 나올 때',
  'AC|FC': '순응·참기와 즉흥·놀이가 겹칠 때',
};

function linkageBalancedSituationExample(selfId: EgoScaleId, peerId: EgoScaleId): string {
  return LINKAGE_BALANCED_SITUATION_EXAMPLE[`${selfId}|${peerId}`] ?? '말이나 행동이 겹친 장면 하나';
}

/**
 * 연계 블록 「조언」 문안 — 쉬운 말·해요체 통일.
 * @see docs/internal-materials/ego-ok/linkage-counsel-wording-ko.md
 */
function linkageCounselBalancedPractice(selfId: EgoScaleId, peerId: EgoScaleId): string {
  const example = linkageBalancedSituationExample(selfId, peerId);
  return `${selfId}와 ${peerId}가 실제로 맞닿는 상황 하나를 정한 뒤(예: ${example}), 각자 한 단계만 조절해 보기로 해 보세요.`;
}

function linkageCounselDualExcess(higherId: EgoScaleId, lowerId: EgoScaleId): string {
  return `먼저 ${higherId}는 말투를 한 단계만 부드럽게 하고, ${lowerId}의 표현이나 말투를 끝까지 듣고, 중간에 끊지 마세요.`;
}

function linkageCounselDualDeficit(selfId: EgoScaleId, peerId: EgoScaleId): string {
  return `${selfId}와 ${peerId} 모두 낮은 단계입니다. 한꺼번에 두 개를 올리지 말고, 이번 면담에서는 한쪽만 한 단계 키우기로 맞추세요. 나머지는 다음에 이어가도 됩니다.`;
}

function linkageCounselOneExcess(highId: EgoScaleId, otherId: EgoScaleId): string {
  return `${highId}는 결론이나 비판하기 전에 잠깐 멈추고, ${otherId}의 기분과 입장을 짧게 되돌려 말해 보세요.`;
}

function linkageCounselOneDeficit(lowId: EgoScaleId, otherId: EgoScaleId): string {
  return `${lowId}를 한 단계만 키우는 작은 실천을 정한 다음, ${otherId}에 무리하게 맞추지 않도록 거리를 두는 연습을 해 보세요.`;
}

/** 높은 에너지에 밀릴 때 긍정 특징이 옮겨 가는 부정 특징. */
const LINKAGE_PULLED_NEG: Record<EgoScaleId, string> = {
  CP: '규칙과 책임이 느슨한 면',
  NP: '냉정하거나 돌봄이 부족한 면',
  A: '판단이 즉흥적이고 일관성이 부족한 면',
  FC: '위축·표현 폐쇄 면',
  AC: '협조가 약하고 불안으로 새는 면',
};

/** 과잉 쪽이 권장 구간 상대에 줄 때 — 「건설적 면이 ~면」 조합이 문법적으로 맞게 */
function linkagePulledFromPositiveLine(otherId: EgoScaleId): string {
  if (otherId === 'FC') {
    return ` ${otherId}의 건설적 면이 줄어들고, 표현이 닫히고 위축되는 쪽으로 밀릴 수 있습니다.`;
  }
  return ` ${otherId}의 건설적 면이 ${LINKAGE_PULLED_NEG[otherId]} 쪽으로 밀릴 수 있습니다.`;
}

type LinkageTone = 'pos' | 'negLow' | 'negHigh';

function linkageTone(stage: number): LinkageTone {
  if (stage > LINKAGE_BAND_HI) return 'negHigh';
  if (stage < LINKAGE_BAND_LO) return 'negLow';
  return 'pos';
}

function linkageStageTrait(id: EgoScaleId, stage: number): string {
  return LINKAGE_STAGE_TRAIT[id][stage - 1] ?? '';
}

/** 두 단계의 특징과, 그 차이에서 생기는 주의. */
function linkagePairReading(selfId: EgoScaleId, selfStage: number, peerId: EgoScaleId, peerStage: number): string {
  const gap = Math.abs(selfStage - peerStage);
  const selfTone = linkageTone(selfStage);
  const peerTone = linkageTone(peerStage);
  const traits = `${selfId}는 ${linkageStageTrait(selfId, selfStage)} ${peerId}는 ${linkageStageTrait(peerId, peerStage)}`;
  const higherId = selfStage >= peerStage ? selfId : peerId;
  const lowerId = selfStage >= peerStage ? peerId : selfId;

  if (selfTone === 'pos' && peerTone === 'pos') {
    const energy =
      gap === 0
        ? `${selfId}와 ${peerId}는 같은 단계의 에너지를 갖고 있고, 서로의 에너지에 영향을 받지 않습니다.`
        : gap === 1
          ? `${selfId}와 ${peerId}는 한 단계의 다른 에너지를 갖고 있지만 둘 다 권장 구간에 있어, 서로의 에너지에 영향을 받지 않습니다.`
          : `${selfId}와 ${peerId}는 ${gap}단계의 다른 에너지를 갖고 있지만 둘 다 권장 구간에 있어, 서로의 에너지에 휩쓸리지 않고 각자의 특징을 유지합니다.`;
    const extra =
      gap === 0
        ? ' 어느 한쪽이 관계를 끌고 가지 않습니다.'
        : gap === 1
          ? ` ${higherId}가 한 칸 높아도 ${lowerId}의 특징이 흐려지지는 않습니다.`
          : '';
    return `${energy} ${traits}${extra}`;
  }

  const selfHigh = selfTone === 'negHigh';
  const peerHigh = peerTone === 'negHigh';
  const selfLow = selfTone === 'negLow';
  const peerLow = peerTone === 'negLow';

  if (selfHigh && peerHigh) {
    const body = linkageDualExcessBody(selfId, selfStage, peerId, peerStage);
    const caution =
      gap === 0
        ? ''
        : gap >= 2
          ? ` 차이 ${gap}단계로 더 높은 ${higherId} 쪽이 대화를 누를 수 있습니다.`
          : ' 한 단계 차이지만 서로에게 부정적 특성이 스며들 수 있습니다.';
    return `${body}${caution}`;
  }

  if (selfLow && peerLow) {
    const raise = bothDeficitRaisePriorityLine(selfId, peerId);
    const stagePair = `${selfId} (${selfStage}단계) · ${peerId} (${peerStage}단계)`;
    const caution =
      gap === 0
        ? `둘 다 ${stagePair}라 에너지가 낮아, 서로 영향을 주고받을 힘도 약합니다. ${raise}`
        : `둘 다 ${stagePair}라 에너지가 낮고(차이 ${gap}단계), 서로 영향을 주고받을 힘이 약합니다. ${raise}`;
    return `${traits} ${caution}`;
  }

  if (selfHigh || peerHigh) {
    const highId = selfHigh ? selfId : peerId;
    const otherId = selfHigh ? peerId : selfId;
    const otherLow = selfHigh ? peerLow : selfLow;
    if (otherLow) {
      return `${traits} ${highId}의 높아진 부정적인 특성이 계속 영향을 주려 하고, 차이가 ${gap}단계라 ${otherId}는 이미 위축된 상태에서 그 영향을 더 받기 쉽습니다.`;
    }
    if (gap >= 2) {
      return `${traits} 차이가 ${gap}단계라 ${otherId}가 권장 구간에 있어도 어느 정도 영향을 받아, 긍정적인 특징이 ${LINKAGE_PULLED_NEG[otherId]} 쪽으로 옮겨갈 수 있습니다.`;
    }
    return `${traits} 차이는 1단계입니다. ${highId}는 영향을 주려 하지만, ${otherId}는 권장 구간에 있어 자신의 특징을 유지합니다.`;
  }

  const lowId = selfLow ? selfId : peerId;
  const otherId = selfLow ? peerId : selfId;
  if (gap >= 2) {
    return `${traits} 차이가 ${gap}단계라 ${lowId}는 위축되어 ${otherId}의 영향을 받기 쉽습니다. ${otherId}는 ${lowId}의 약한 에너지에 휩쓸리지 않습니다.`;
  }
  return `${traits} 차이는 1단계입니다. ${lowId}는 에너지가 낮아 부정적인 특징이 나타나고, ${otherId}는 권장 구간에 있어 자신의 특징을 유지합니다.`;
}

function linkageNowLine(
  selfId: EgoScaleId,
  peerId: EgoScaleId,
  selfStage: Plus243Stage,
  peerStage: Plus243Stage,
): string {
  return `${selfId}는 ${selfStage}단계, ${peerId}는 ${peerStage}단계입니다. ${linkagePairReading(selfId, selfStage, peerId, peerStage)}`;
}

/** 권장 구간 밖(부족·과잉)이 섞이면 주의·관심 포인트가 있는 설명으로 본다. */
function linkageStagesNeedAttention(selfStage: number, peerStage: number): boolean {
  return linkageTone(selfStage) !== 'pos' || linkageTone(peerStage) !== 'pos';
}

function buildEgogramLinkageRows(
  selfId: EgoScaleId,
  selfStage: Plus243Stage,
  peers: readonly EgoScalePeerStage[],
): EgogramLinkageRow[] {
  const rows: EgogramLinkageRow[] = [];
  const canRise = selfStage < 9;
  const canFall = selfStage > 1;
  for (const peer of peers) {
    const upStage = Math.min(9, selfStage + 1) as Plus243Stage;
    const downStage = Math.max(1, selfStage - 1) as Plus243Stage;
    const upBody = linkageNowLine(selfId, peer.id, upStage, peer.stage);
    const downBody = linkageNowLine(selfId, peer.id, downStage, peer.stage);
    rows.push({
      peerId: peer.id,
      peerStage: peer.stage,
      selfStage,
      now: linkageNowLine(selfId, peer.id, selfStage, peer.stage),
      // 9단계는 더 높아질 수 없고, 1단계는 더 줄어들 수 없어 해당 가정 블록을 생략한다.
      ifSelfRises: canRise
        ? `① 만약에 ${selfId}가 ${upStage}단계로 높아지면, ${upBody}`
        : '',
      ifSelfFalls: canFall
        ? `② 만약에 ${selfId}가 ${downStage}단계로 줄어들면, ${downBody}`
        : '',
      nowCaution: linkageStagesNeedAttention(selfStage, peer.stage),
      ifSelfRisesCaution: canRise ? linkageStagesNeedAttention(upStage, peer.stage) : false,
      ifSelfFallsCaution: canFall ? linkageStagesNeedAttention(downStage, peer.stage) : false,
    });
  }
  return rows;
}

/** 주의 블록 긴급도 — 과잉 맞물림 > 과잉·부족 > 이중 부족 > 단일 부족 > 권장 구간 */
function linkageCounselPriority(selfStage: Plus243Stage, peerStage: Plus243Stage): number {
  const selfTone = linkageTone(selfStage);
  const peerTone = linkageTone(peerStage);
  const gap = Math.abs(selfStage - peerStage);

  if (selfTone === 'negHigh' && peerTone === 'negHigh') {
    return 400 + gap * 10;
  }
  if (selfTone === 'negHigh' || peerTone === 'negHigh') {
    let score = 320 + gap * 12;
    if (selfTone === 'negLow' || peerTone === 'negLow') score += 40;
    return score;
  }
  if (selfTone === 'negLow' && peerTone === 'negLow') {
    return 220 + gap * 6;
  }
  if (selfTone === 'negLow' || peerTone === 'negLow') {
    return 160 + gap * 8;
  }
  return 80 + (gap >= 2 ? gap * 15 : gap);
}

function peerOrderIndex(peerId: EgoScaleId): number {
  return EGO_SCALE_PATTERN_ORDER.indexOf(peerId);
}

/**
 * 상담 순서 줄 — 탭 자아(selfId)는 생략하고, 연계 상대(peerId) + 주의 유형만 표시.
 * @see docs/internal-materials/ego-ok/linkage-counsel-wording-ko.md §추천 상담 순서
 */
function linkageCounselShortTitle(
  selfId: EgoScaleId,
  selfStage: Plus243Stage,
  peerId: EgoScaleId,
  peerStage: Plus243Stage,
): string {
  const selfTone = linkageTone(selfStage);
  const peerTone = linkageTone(peerStage);
  const gap = Math.abs(selfStage - peerStage);
  const higherId = selfStage >= peerStage ? selfId : peerId;

  if (selfTone === 'negHigh' && peerTone === 'negHigh') {
    if (gap >= 2) return '과잉 맞물림·단계 우세';
    return '과잉 맞물림';
  }
  if (selfTone === 'negHigh' || peerTone === 'negHigh') {
    const highId = selfTone === 'negHigh' ? selfId : peerId;
    if (selfTone === 'negLow' || peerTone === 'negLow') {
      return '과잉×부족';
    }
    return highId === selfId ? '과잉 영향' : '과잉';
  }
  if (selfTone === 'negLow' && peerTone === 'negLow') return '이중 부족·에너지 회복';
  if (selfTone === 'negLow' || peerTone === 'negLow') {
    return '부족 보완';
  }
  if (gap >= 2) {
    return higherId === selfId
      ? `권장 구간·${gap}단계 차`
      : `권장 구간·${gap}단계 높음`;
  }
  return '권장 구간·장면 조율';
}

/** 하단 주의사항(impact) 긴급도 순 → 추천 상담 순서 */
export function buildEgogramLinkageCounselRecommendedOrder(
  items: readonly EgogramLinkageCounselItem[],
): EgogramLinkageCounselOrderStep[] {
  const sorted = [...items].sort((a, b) => {
    if (b.priority !== a.priority) return b.priority - a.priority;
    return peerOrderIndex(a.peerId) - peerOrderIndex(b.peerId);
  });
  return sorted.map((item) => ({
    peerId: item.peerId,
    shortTitle: item.shortTitle,
  }));
}

/** 연계 블록 — 자아(self)와 다른 4척도: 부정 영향 + 짧은 상담 주의 */
export function buildEgogramLinkageCounselItems(
  selfId: EgoScaleId,
  selfStage: Plus243Stage,
  peers: readonly EgoScalePeerStage[],
): EgogramLinkageCounselItem[] {
  return peers.map((peer) => {
    const { impact, counsel } = linkageNegativeCounselPair(selfId, selfStage, peer.id, peer.stage);
    return {
      peerId: peer.id,
      impact,
      counsel,
      priority: linkageCounselPriority(selfStage, peer.stage),
      shortTitle: linkageCounselShortTitle(selfId, selfStage, peer.id, peer.stage),
    };
  });
}

function linkageNegativeCounselPair(
  selfId: EgoScaleId,
  selfStage: Plus243Stage,
  peerId: EgoScaleId,
  peerStage: Plus243Stage,
): { impact: string; counsel: string } {
  const gap = Math.abs(selfStage - peerStage);
  const selfTone = linkageTone(selfStage);
  const peerTone = linkageTone(peerStage);
  const higherId = selfStage >= peerStage ? selfId : peerId;
  const lowerId = selfStage >= peerStage ? peerId : selfId;

  const baseCounsel = linkageCounselBalancedPractice(selfId, peerId);

  if (selfTone === 'negHigh' && peerTone === 'negHigh') {
    const body = linkageDualExcessBody(selfId, selfStage, peerId, peerStage);
    const cpAcOverlap = linkageCpAcDualExcessOverlapCaution(selfId, peerId);
    return {
      impact: `${selfId} ${selfStage}단계 · ${peerId} ${peerStage}단계 — 둘 다 과잉 쪽이라 부정적 면이 맞물리기 쉽습니다. ${body}${cpAcOverlap}${
        gap >= 2 ? ` 차이 ${gap}단계로 더 높은 ${higherId} 쪽이 대화를 누를 수 있습니다.` : ''
      }`,
      counsel: linkageCounselDualExcess(higherId, lowerId),
    };
  }

  if (selfTone === 'negLow' && peerTone === 'negLow') {
    return {
      impact: `${selfId} ${selfStage}단계 · ${peerId} ${peerStage}단계 — 둘 다 부족이라 위축·회피가 겹치기 쉽습니다. ${bothDeficitRaisePriorityLine(selfId, peerId)}`,
      counsel: linkageCounselDualDeficit(selfId, peerId),
    };
  }

  if (selfTone === 'negHigh' || peerTone === 'negHigh') {
    const highId = selfTone === 'negHigh' ? selfId : peerId;
    const otherId = highId === selfId ? peerId : selfId;
    const otherStage = highId === selfId ? peerStage : selfStage;
    const otherTone = highId === selfId ? peerTone : selfTone;
    const highStage = highId === selfId ? selfStage : peerStage;
    const pull =
      otherTone === 'pos'
        ? linkagePulledFromPositiveLine(otherId)
        : ` ${otherId}는 이미 약한 편이라 ${highId}의 부정적 특성을 더 크게 받아들이기 쉽습니다.`;
    const excessLead =
      highStage >= 7
        ? ` ${highId}는 ${linkageStageTrait(highId, highStage)}`
        : '';
    return {
      impact: `${selfId} ${selfStage}단계 · ${peerId} ${peerStage}단계 — ${highId}의 과잉 부정 특성이 ${otherId}(${otherStage}단계)에 스며들기 쉽습니다.${excessLead}${pull}`,
      counsel: linkageCounselOneExcess(highId, otherId),
    };
  }

  if (selfTone === 'negLow' || peerTone === 'negLow') {
    const lowId = selfTone === 'negLow' ? selfId : peerId;
    const otherId = lowId === selfId ? peerId : selfId;
    return {
      impact: `${selfId} ${selfStage}단계 · ${peerId} ${peerStage}단계 — ${lowId}가 부족 구간이라 ${otherId}의 영향을 받으면 ${LINKAGE_PULLED_NEG[lowId]}이 더 도드라질 수 있습니다. 차이 ${gap}단계.`,
      counsel: linkageCounselOneDeficit(lowId, otherId),
    };
  }

  return {
    impact:
      gap >= 2
        ? `${selfId} ${selfStage}단계 · ${peerId} ${peerStage}단계 — 권장 구간이지만 ${higherId}가 ${gap}단계 높아, 갈등 때 ${lowerId} 쪽 ${LINKAGE_PULLED_NEG[lowerId]}이 눌릴 수 있습니다.`
        : `${selfId} ${selfStage}단계 · ${peerId} ${peerStage}단계 — 둘 다 권장 구간이나, 피로·스트레스 때 각자의 약한 부정 습관이 동시에 드러날 수 있습니다.`,
    counsel: baseCounsel,
  };
}

type PoleWatch = { high: string; low: string; even: string };

const EGO_POLE_WATCH: Record<EgoScaleId, { pos: PoleWatch; neg: PoleWatch }> = {
  CP: {
    pos: {
      high: '목표·책임·원칙이 뚜렷함. 규칙 경직과 과한 요구 여부를 살펴 주십시오.',
      low: '건설적 자기관리·신뢰가 약함. 작은 규칙부터 회복해 주십시오.',
      even: '긍정·부정 비율이 비슷함. 원칙과 비판을 함께 봐 주십시오.',
    },
    neg: {
      high: '비판·통제·경직이 높은 편입니다. 위축·반발·분노 폭발에 주의해 주십시오.',
      low: '부정 비율이 낮아도 억누른 비판이 나중에 터지지 않는지 표현을 점검해 주십시오.',
      even: '부정 비율이 긍정과 비슷함. 통제·방어가 쌓이지 않는지 주의해 주십시오.',
    },
  },
  NP: {
    pos: {
      high: '배려·헌신이 따뜻함. 거절 불가·과보호·소진 징후를 함께 봐 주십시오.',
      low: '돌봄·격려가 약함. 인정 한 가지를 의식적으로 표현해 주십시오.',
      even: '긍정 돌봄과 거리두기가 비슷함. 온기와 선 긋기를 함께 살펴 주십시오.',
    },
    neg: {
      high: '방임·냉정·인정 부족이 높은 편입니다. 방치·거절로 느껴지지 않도록 주의해 주십시오.',
      low: '부정 비율이 낮아도 거절 불능으로 번지지 않는지 봐 주십시오.',
      even: '부정 비율이 긍정과 비슷함. 감정 거리두기가 습관이 되지 않는지 주의해 주십시오.',
    },
  },
  A: {
    pos: {
      high: '경청·계획·사실 판단이 강점. 논리만 앞서지 않도록 속도를 조절해 주십시오.',
      low: '합리·결단이 약함. 사실 하나를 먼저 확인해 주십시오.',
      even: '판단과 즉흥이 비슷함. 계획과 감정 반응을 같은 무게로 점검해 주십시오.',
    },
    neg: {
      high: '일관성 부족·주관 반응이 높은 편입니다. 약속·판단 신뢰가 흔들리지 않도록 주의해 주십시오.',
      low: '부정 비율이 낮아도 사실만 모아 공감이 비지 않는지 관계 장면을 봐 주십시오.',
      even: '부정 비율이 긍정과 비슷함. 즉흥 반응이 계획을 밀지 않는지 주의해 주십시오.',
    },
  },
  FC: {
    pos: {
      high: '개방·창의·활력. 자발이 충동·무책임으로 번지지 않도록 멈춤을 두어 주십시오.',
      low: '즐거움·표현이 약함. 작은 놀이·선택부터 열어 주십시오.',
      even: '활력과 억압이 비슷함. 자유와 책임을 함께 봐 주십시오.',
    },
    neg: {
      high: '억압·폐쇄 또는 무책임 충동이 높은 편입니다. 반동·관계 파열에 주의해 주십시오.',
      low: '부정 비율이 낮아도 참은 감정이 한 번에 터지지 않는지 표현 주기를 살펴 주십시오.',
      even: '부정 비율이 긍정과 비슷함. 닫힘과 충동이 번갈아 나오지 않는지 주의해 주십시오.',
    },
  },
  AC: {
    pos: {
      high: '협력·경청·규칙 준수가 관계 조율에 유용합니다. 착한 역할만 유지하며 욕구를 잃지 않는지 봐 주십시오.',
      low: '협조·조율이 약함. 규칙 경시가 신뢰를 해치지 않도록 역할과 규칙을 다시 정해 주십시오.',
      even: '협조와 속박이 비슷함. 맞추기와 자기 욕구를 함께 확인해 주십시오.',
    },
    neg: {
      high: '죄책·자기속박·열등·적대가 높은 편입니다. 참다 폭발·위축에 주의해 주십시오.',
      low: '부정 비율이 낮아도 순응 뒤 말하지 못한 불만이 쌓이지 않는지 점검해 주십시오.',
      even: '부정 비율이 긍정과 비슷함. 내적 압박이 몸과 관계로 새지 않는지 주의해 주십시오.',
    },
  },
};

/** 부정성 상담 포인트 — 구간 라벨 앞뒤 공백 1칸 + 작은따옴표 */
export function formatPolarityCounselQuotedBandLabel(label: string): string {
  return ` '${label}' `;
}

/** 자아별 성격특성 첫 문장 → 5~9 요약 「1. 특성」 맨 아래로 이동 */
export function buildTraitScaleExamHeadSentence(scale: EgoOkScaleScore): string {
  const tier = rawScoreToPlus243Tier(scale.raw);
  const name = EGO_ENERGY_DISPLAY_NAMES[scale.id];
  const { posPct, negPct } = egoPolaritySharePercents(scale.positiveRaw, scale.negativeRaw);
  const band = plus243StageBand(tier.stage);
  const bandNote =
    band === 'normal' ? '' : band === 'deficit' ? ' (부족)' : ' (과잉)';
  return `이번 검사 ${scale.id}(${name})는 ${tier.stage}단계${bandNote}, 합 ${scale.raw}점, 긍정 ${posPct}%·부정 ${negPct}%입니다.`;
}

/** 긍정·부정 비율 — 둘의 합이 항상 100 */
export function egoPolaritySharePercents(positiveRaw: number, negativeRaw: number): {
  posPct: number;
  negPct: number;
} {
  const total = positiveRaw + negativeRaw;
  if (total <= 0) return { posPct: 50, negPct: 50 };
  const posPct = Math.round((positiveRaw / total) * 100);
  return { posPct, negPct: 100 - posPct };
}

function poleWatchLine(scaleId: EgoScaleId, pole: 'pos' | 'neg', pct: number, otherPct: number): string {
  const label = pole === 'pos' ? '긍정' : '부정';
  const copy = EGO_POLE_WATCH[scaleId][pole];
  const tone = pct > otherPct + 8 ? copy.high : otherPct > pct + 8 ? copy.low : copy.even;
  return `${scaleId}(${label})(${pct}%): ${tone}`;
}

const POLARITY_BALANCED_COUNSEL: Record<EgoScaleId, string> = {
  CP: '원칙·책임 장면과 비판·통제 장면을 같은 무게로 살펴 주십시오.',
  NP: '온기·헌신과 감정 거리두기가 함께 나타날 수 있으니, 배려와 선 긋기를 한 세션에서 번갈아 확인해 주십시오.',
  A: '합리·계획 반응과 즉흥·주관 반응을 같은 무게로 점검해 주십시오.',
  FC: '활력·개방과 억압·충동이 번갈아 나오지 않는지 함께 봐 주십시오.',
  AC: '협조·맞춤과 죄책·속박이 동시에 작동하지 않는지 확인해 주십시오.',
};

/** 「CP(긍정) · CP(부정) 읽기」 등 블록 마지막 줄 — 이번 검사 긍·부 차이 + 상담 조언 */
export function describePolarityReadingClosingLine(
  scaleId: EgoScaleId,
  scale: EgoOkScaleScore,
  plus243Stage: Plus243Stage = rawScoreToPlus243Tier(scale.raw).stage,
): string {
  const { posPct, negPct } = egoPolaritySharePercents(scale.positiveRaw, scale.negativeRaw);
  const pos = scale.positiveRaw;
  const neg = scale.negativeRaw;
  const watch = EGO_POLE_WATCH[scaleId];
  const scaleWithStage = `${scaleId} ${plus243Stage}단계`;
  const negShare = formatEgogramPoleSharePhrase('부정', negPct, neg);
  const negGapFromRecommended = formatNegativePctGapFromRecommended(negPct);
  const bandLabel = egogramPolarityBandChipCopy(classifyEgogramNegativePct(negPct)).label;
  const quotedBandLabel = formatPolarityCounselQuotedBandLabel(bandLabel);

  const diffPart =
    `이번 검사 ${scaleWithStage}는 ${negShare}로 권장구간 ${EGOGRAM_NEGATIVE_RECOMMENDED_MAX_PCT}%이하와 ` +
    `차이가 부정 ${negGapFromRecommended}로${quotedBandLabel}입니다`;

  let counsel: string;
  if (posPct > negPct + 8) {
    counsel = `${watch.pos.high} 한편 ${watch.neg.low}`;
  } else if (negPct > posPct + 8) {
    counsel = `${watch.neg.high} 한편 ${watch.pos.low}`;
  } else {
    counsel = POLARITY_BALANCED_COUNSEL[scaleId];
  }

  return `${diffPart}. 상담에서는 ${counsel}`;
}

function stripPolarityTraitLead(line: string): string {
  const colon = line.indexOf(': ');
  return colon >= 0 ? line.slice(colon + 2) : line;
}

export type PolarityReadingSections = {
  positiveBody: string;
  negativeBody: string;
  /** 1~2문장: 이번 검사 해석 → 상담 조언 */
  counselLines: string[];
};

/** 부정성 탭 — 긍정 / 부정 / 상담 포인트 본문 */
export function buildPolarityReadingSections(
  scaleId: EgoScaleId,
  scale: EgoOkScaleScore,
  plus243Stage?: Plus243Stage,
): PolarityReadingSections {
  const stage = plus243Stage ?? rawScoreToPlus243Tier(scale.raw).stage;
  const traits = EGO_POLARITY_READING_TRAITS[scaleId];
  const closing = describePolarityReadingClosingLine(scaleId, scale, stage);
  const marker = '상담에서는 ';
  const idx = closing.indexOf(marker);
  const interpret =
    idx >= 0 ? closing.slice(0, idx).trimEnd().replace(/\.\s*$/, '') : closing.replace(/\.\s*$/, '');
  const counsel = idx >= 0 ? closing.slice(idx + marker.length).trim() : '';
  const counselLines = counsel ? [interpret, counsel] : interpret ? [interpret] : [];
  return {
    positiveBody: stripPolarityTraitLead(traits.positive),
    negativeBody: stripPolarityTraitLead(traits.negative),
    counselLines,
  };
}

/** @deprecated buildPolarityReadingSections 사용 */
export function buildPolarityReadingLines(
  scaleId: EgoScaleId,
  scale: EgoOkScaleScore,
  plus243Stage?: Plus243Stage,
): string[] {
  const sections = buildPolarityReadingSections(scaleId, scale, plus243Stage);
  return [sections.positiveBody, sections.negativeBody, ...sections.counselLines];
}

/** 자아 탭 「상담 포인트」에 붙이는 부정·긍정 균형 한 줄 */
export function describePolarityCounselForScaleOverview(
  scaleId: EgoScaleId,
  scale: EgoOkScaleScore,
  plus243Stage: Plus243Stage,
): string {
  const { posPct, negPct } = egoPolaritySharePercents(scale.positiveRaw, scale.negativeRaw);
  const closing = describePolarityReadingClosingLine(scaleId, scale, plus243Stage);
  const counselIdx = closing.indexOf('상담에서는 ');
  const counselTail = counselIdx >= 0 ? closing.slice(counselIdx) : closing;
  if (negPct >= 41) {
    return `부정성(이번 검사): 부정 ${negPct}% — ${counselTail}`;
  }
  if (negPct > posPct + 8) {
    return `긍·부 균형(이번 검사): 부정 쪽이 ${negPct - posPct}% 높음 — ${counselTail}`;
  }
  return `긍·부 균형(이번 검사): ${counselTail}`;
}

export type EgoScalePeerStage = { id: EgoScaleId; stage: Plus243Stage };

export type EgoScaleOverviewOptions = {
  /** 속마음 불일치 시 상담 포인트에 한 줄 추가 */
  innerMindCounselLine?: string | null;
  /** 속마음 쌍별 상담 문장 추가(최대 5개까지 채울 때) */
  innerMindExtraCounselLines?: readonly string[];
};

const SCALE_OVERVIEW_COUNSEL_MIN = 3;
const SCALE_OVERVIEW_COUNSEL_MAX = 5;

function uniqueCounselLines(candidates: (string | null | undefined)[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of candidates) {
    const t = raw?.replace(/\s+/g, ' ').trim();
    if (!t || t.length < 8 || seen.has(t)) continue;
    seen.add(t);
    out.push(t);
    if (out.length >= SCALE_OVERVIEW_COUNSEL_MAX) break;
  }
  return out;
}

function buildScaleOverviewCounselPointLines(
  scaleId: EgoScaleId,
  scale: EgoOkScaleScore,
  stage: Plus243Stage,
  staticLines: readonly string[],
  options: EgoScaleOverviewOptions,
  egogram?: readonly EgoOkScaleScore[],
): string[] {
  const reading = buildPolarityReadingSections(scaleId, scale, stage);
  const polarityOverview = describePolarityCounselForScaleOverview(scaleId, scale, stage);
  const statusPrompt =
    egogram && egogram.length > 0 ? buildEgoScaleCounselFlowStatusPrompt(scaleId, egogram) : null;

  let merged = uniqueCounselLines([
    ...staticLines,
    ...reading.counselLines,
    polarityOverview,
    statusPrompt,
    options.innerMindCounselLine,
    ...(options.innerMindExtraCounselLines ?? []),
  ]);

  if (merged.length < SCALE_OVERVIEW_COUNSEL_MIN) {
    const negHint = stripPolarityTraitLead(EGO_POLARITY_READING_TRAITS[scaleId].negative);
    merged = uniqueCounselLines([
      ...merged,
      `부정 측면 점검: ${briefOverviewClause(negHint, 120)}`,
    ]);
  }

  return merged.slice(0, SCALE_OVERVIEW_COUNSEL_MAX);
}

function briefOverviewClause(text: string, max = 100): string {
  const t = text.replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  return `${t.slice(0, max - 1)}…`;
}

/** 상담 순서 · CP 자아 카드 — 분석 탭 「지금 상태」 첫 줄(과잉/부족 요약) */
export function buildEgoScaleCounselFlowStatusPrompt(
  scaleId: EgoScaleId,
  egogram: readonly EgoOkScaleScore[],
  stages?: EgogramStageMap,
): string | null {
  const scale = egogram.find((s) => s.id === scaleId);
  if (!scale) return null;
  const stage = rawScoreToPlus243Tier(scale.raw).stage;
  const guidance = buildPlus243StageGuidance(scaleId, stage, stages);
  const head = guidance[0];
  if (!head) return null;
  const prefix = `${scaleId} ·`;
  const body = head.startsWith(prefix) ? head.slice(prefix.length).trim() : head.trim();
  return briefOverviewClause(body, 100);
}

/** 상담 순서 — 「특징」 블록(수동 trait, 지금 상태와 겹치지 않게) */
export function buildEgoScaleCounselFlowTraitPrompt(
  scaleId: EgoScaleId,
  stage: Plus243Stage,
  statusPrompt: string | null,
): string | null {
  const trait = getManualNineStageBlock(scaleId, stage).trait.trim();
  if (!trait) return null;
  const brief = briefOverviewClause(trait, 100);
  if (statusPrompt && brief.length > 24 && statusPrompt.includes(brief.slice(0, 24))) return null;
  return `특징: ${brief}`;
}

/** 이고그램 특징 탭 · 개요(특성 + 이번 검사 눈여겨볼 포인트) */
export function buildEgoScaleOverviewContent(
  scaleId: EgoScaleId,
  scale: EgoOkScaleScore,
  entry: Plus243ScaleEntry,
  peers: readonly EgoScalePeerStage[] = [],
  options: EgoScaleOverviewOptions = {},
  egogram?: readonly EgoOkScaleScore[],
): EgoScaleOverviewContent {
  const examHeadLine = buildTraitScaleExamHeadSentence(scale);
  const blocks: EgoScaleOverviewBlock[] = EGO_SCALE_OVERVIEW_STATIC[scaleId]
    .filter((b) => !isPolarityReadingBlockTitle(scaleId, b.title))
    .map((b) => {
      if (b.title.startsWith('연계 이고그램')) {
        return {
          title: b.title,
          lines: [],
          linkageCounsel: (() => {
            const items = buildEgogramLinkageCounselItems(scaleId, entry.tier.stage, peers);
            return {
              selfId: scaleId,
              items,
              recommendedOrder: buildEgogramLinkageCounselRecommendedOrder(items),
            };
          })(),
        };
      }
      if (b.title === '특성') {
        return { title: b.title, lines: [...b.lines, examHeadLine] };
      }
      if (b.title === '상담 포인트') {
        return {
          title: b.title,
          lines: buildScaleOverviewCounselPointLines(
            scaleId,
            scale,
            entry.tier.stage,
            b.lines,
            options,
            egogram,
          ),
        };
      }
      return { title: b.title, lines: [...b.lines] };
    });

  if (egogram?.length) {
    blocks.push({
      title: '자율치료',
      lines: [],
      selfHelpPlan: buildSelfHelpTherapyScalePlan(scale, egogram),
    });
  }

  return { blocks };
}

export { EGO_SCALE_PATTERN_ORDER };