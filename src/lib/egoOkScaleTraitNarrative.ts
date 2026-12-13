import { EGO_ENERGY_DISPLAY_NAMES } from '@/lib/egogramEnergyStageComments';
import {
  EGO_SCALE_PATTERN_ORDER,
  formatCurrentStageLeadIn,
  formatTraitStageLead,
  plus243StageBand,
  plus243StageBandLabel,
  plus243TierToAscii,
  rawScoreToPlus243Tier,
  type Plus243ScaleEntry,
  type Plus243Stage,
  type Plus243Tier,
} from '@/lib/egogram243Plus';
import {
  buildManualNineStageInsight,
  buildPlus243StageGuidance,
  type ManualNineStageInsight,
} from '@/lib/egogramManualNineStage';
import { aggregateScaleCriteria } from '@/lib/egoOkItemScaleCriteria';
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
  const stageLead = formatTraitStageLead(manual.tier);
  let text = manual.trait.trim();
  if (text.startsWith(`${stageLead} `)) {
    return text;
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
): string[] {
  const lines: string[] = [];
  const seen = new Set<string>();
  const name = EGO_ENERGY_DISPLAY_NAMES[scaleId];
  const band = plus243StageBand(entry.tier.stage);

  pushUnique(
    lines,
    seen,
    `이번 검사 — ${scaleId}(${name}): 243+ 합 ${entry.tier.label} · ${entry.tier.stage}단계 · 척도 합 ${scale.raw}점.`,
  );
  pushUnique(
    lines,
    seen,
    `긍정 ${plus243TierToAscii(posTier)} · 부정 ${plus243TierToAscii(negTier)} · 5단계 ${scale.fiveLevel} · 에너지 ${plus243StageBandLabel(band)}.`,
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
  const manual = buildManualNineStageInsight(scaleId, scale.raw, manualRole);
  pushUnique(lines, seen, manual.trait);
  if (manual.strengths[0]) pushUnique(lines, seen, `강점: ${manual.strengths[0]}`);
  if (manual.cautions[0]) pushUnique(lines, seen, `주의: ${manual.cautions[0]}`);

  for (const hint of buildPlus243StageGuidance(scaleId, entry.tier.stage).slice(0, 2)) {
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
    pushUnique(lines, seen, `${polePositive.label} 쪽이 ${poleNegative.label}보다 뚜렷해 타인·자기에 대한 긍정적 태도가 우세합니다.`);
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

/** 상담사 관심 축 — 척도별 고정 달락(3~4개) */
const EGO_SCALE_OVERVIEW_STATIC: Record<EgoScaleId, readonly EgoScaleOverviewStaticBlock[]> = {
  CP: [
    {
      title: '특성 및 상담 포인트',
      lines: [
        '비판적 부모(CP) — 가치·규범·책임·도덕을 대표하는 부모 자아.',
        '내담자의 「기준」이 자기에게도 적용되는지, 타인에게만 요구되는지 구분해 주십시오. 예: 본인 지각은 「바쁘니 어쩔 수 없다」고 넘기면서, 팀원 지각은 회의에서 공개 지적하는 이중 기준.',
        '비판·통제가 관계·일상에 스며든 장면을 먼저 확인해 주십시오. 예: 회의에서 실수 지적, 가정에서 「해야 한다」 반복.',
      ],
    },
    {
      title: 'CP(긍정) · CP(부정) 읽기',
      lines: [
        'CP(긍정): 목표·책임·원칙·규범·완결성 — 건설적 자기관리·신뢰·시민의식.',
        'CP(부정): 비판·통제·경직·방어·분노 — 권위·간섭·수용 거부·좌절 시 폭발.',
      ],
    },
    {
      title: '연계 이고그램간의 관계',
      lines: [],
    },
  ],
  NP: [
    {
      title: '특성 및 상담 포인트',
      lines: [
        '양육적 부모(NP) — 돌봄·공감·격려·보호·헌신.',
        '인정·정서 지지와 거절·맡기기 부담을 함께 살펴 주십시오. 예: 도와달라는 말에 거절하지 못해 자기 일정이 밀리는 경우.',
      ],
    },
    {
      title: 'NP(긍정) · NP(부정) 읽기',
      lines: [
        'NP(긍정): 배려·원조·온화·헌신 — 관계를 따뜻하게 유지하려는 면.',
        'NP(부정): 방임·냉정·인정 부족 — 감정 거리두기·돌봄 회피. 예: 상대 감정에 「그건 네 문제」로 거리를 두는 말.',
      ],
    },
    {
      title: '연계 이고그램간의 관계',
      lines: [],
    },
  ],
  A: [
    {
      title: '특성 및 상담 포인트',
      lines: [
        '성인 자아(A) — 이성·합리·판단·계획·사실 수집.',
        '감정·충동과 분리된 문제 해결, 판단의 일관성·신뢰를 확인해 주십시오. 예: 같은 사안을 어제와 오늘 다르게 결정하는 경우.',
      ],
    },
    {
      title: 'A(긍정) · A(부정) 읽기',
      lines: [
        'A(긍정): 경청·합리·결단·계획 — 사실 기반 문제 해결.',
        'A(부정): 일관성 부족·즉흥·주관 — 그때그때 반응·신뢰 저하. 예: 근거 없이 「그냥 느낌이 그래서」로 결론을 바꾸는 경우.',
      ],
    },
    {
      title: '연계 이고그램간의 관계',
      lines: [],
    },
  ],
  FC: [
    {
      title: '특성 및 상담 포인트',
      lines: [
        '자유로운 아이(FC) — 창의·직감·놀이·자발·감정 표현.',
        '즐거움·새로움에 대한 개방과, 충동·자기중심이 과하지 않은지 살펴 주십시오. 예: 재미있어 바로 결정했다가 약속을 미루는 경우.',
      ],
    },
    {
      title: 'FC(긍정) · FC(부정) 읽기',
      lines: [
        'FC(긍정): 개방·창조·적극·직감 — 활력·유머·창의.',
        'FC(부정): 억압·폐쇄·무책임 충동 — 스트레스 누적·반동 행동. 예: 평소 참다가 술·충동 구매·갑작스런 화로 새는 경우.',
      ],
    },
    {
      title: '연계 이고그램간의 관계',
      lines: [],
    },
  ],
  AC: [
    {
      title: '특성 및 상담 포인트',
      lines: [
        '순응하는 아이(AC) — 협조·타협·규칙 준수·타인 기대 부응.',
        '「착한 아이」 역할, 죄책감·자기비하, 말하지 못한 욕구불만·불안을 확인해 주십시오. 예: 거절 뒤 「내가 나쁘다」며 오래 자책하는 경우.',
      ],
    },
    {
      title: 'AC(긍정) · AC(부정) 읽기',
      lines: [
        'AC(긍정): 협력·경청·규칙 준수 — 관계 조율·팀워크.',
        'AC(부정): 죄책감·자기속박·열등감·적대 — 내적 압박·과민. 예: 작은 지적에도 「나는 부족하다」로 받아들이는 경우.',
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
  ifSelfRises: string;
  ifSelfFalls: string;
};

export type EgoScaleOverviewBlock = {
  title: string;
  lines: string[];
  linkage?: {
    selfId: EgoScaleId;
    rows: EgogramLinkageRow[];
  };
};

export type EgoScaleOverviewContent = {
  blocks: EgoScaleOverviewBlock[];
};

/** 연계 이고그램에 미칠 수 있는 부정적 영향 — self가 치우칠 때만 간략 안내 */
type LinkageShiftRisk = { ifSelfRises: string; ifSelfFalls: string };

const EGO_LINKAGE_SHIFT: Record<EgoScaleId, Partial<Record<EgoScaleId, LinkageShiftRisk>>> = {
  CP: {
    NP: {
      ifSelfRises: '비판과 통제가 앞에 서고, NP의 돌봄과 격려가 가려져 상대가 위축되거나 반발할 수 있습니다.',
      ifSelfFalls: '책임과 기준이 느슨해지고, NP 쪽에서는 챙겨 주기만 하고 거절은 못하는 면이 앞에 나설 수 있습니다.',
    },
    A: {
      ifSelfRises: '정답과 비판이 앞서고, A가 사실을 듣고 판단하는 흐름이 막힐 수 있습니다.',
      ifSelfFalls: '원칙을 살피는 힘이 약해지고, A의 판단이 즉흥적으로 들쭉날쭉해질 수 있습니다.',
    },
    FC: {
      ifSelfRises: '자발적인 놀이를 틀리다고 지적하게 되고, FC의 활력과 표현이 줄어들 수 있습니다.',
      ifSelfFalls: '규범이 약해지고, FC의 충동과 자기중심이 더 또렷해질 수 있습니다.',
    },
    AC: {
      ifSelfRises: '「해야 한다」가 커지고, AC의 순응과 죄책이 함께 커져 위축되거나 나중에 터질 수 있습니다.',
      ifSelfFalls: '기준이 흐려지고, AC는 맞추기만 하다가 자기 욕구를 놓치기 쉽습니다.',
    },
  },
  NP: {
    CP: {
      ifSelfRises: '과보호와 거절하지 못함이 커지고, CP의 책임과 기준이 흐려질 수 있습니다.',
      ifSelfFalls: '돌봄이 줄고, CP의 말투가 냉정하고 비판적으로 들릴 수 있습니다.',
    },
    A: {
      ifSelfRises: '감정으로 돌보는 면이 커지고, A의 사실과 계획을 보는 판단이 흐려질 수 있습니다.',
      ifSelfFalls: '공감이 줄고, A 쪽에서 관계를 신뢰하는 느낌이 약해질 수 있습니다.',
    },
    FC: {
      ifSelfRises: '과보호가 커지고, FC가 스스로 놀고 표현하는 힘이 막힐 수 있습니다.',
      ifSelfFalls: '인정이 줄고, FC의 표현과 활력이 닫힐 수 있습니다.',
    },
    AC: {
      ifSelfRises: '거절을 미루게 되고, AC의 순응과 죄책만 커질 수 있습니다.',
      ifSelfFalls: '배려가 약해지고, AC의 거리두기와 불안으로 이어질 수 있습니다.',
    },
  },
  A: {
    CP: {
      ifSelfRises: '논리와 사실만 앞에 서고, CP의 규범이 차갑게 느껴질 수 있습니다.',
      ifSelfFalls: '판단이 흔들리고, CP의 책임과 기준도 함께 약해질 수 있습니다.',
    },
    NP: {
      ifSelfRises: '분석이 앞서고, NP의 감정과 돌봄이 마를 수 있습니다.',
      ifSelfFalls: '계획이 부족해지고, NP가 관계를 받치는 힘이 불안해질 수 있습니다.',
    },
    FC: {
      ifSelfRises: '합리만 앞에 서고, FC의 즐거움과 직감이 눌릴 수 있습니다.',
      ifSelfFalls: '즉흥으로만 대응하게 되고, FC의 충동과 섞여 보일 수 있습니다.',
    },
    AC: {
      ifSelfRises: '효율과 사실만 보게 되고, AC의 협조가 기계적으로 보일 수 있습니다.',
      ifSelfFalls: '일관성이 줄고, AC의 맞추려는 불안이 커질 수 있습니다.',
    },
  },
  FC: {
    CP: {
      ifSelfRises: '즉흥과 자기중심이 커지고, CP의 책임과 규범이 흐려 보일 수 있습니다.',
      ifSelfFalls: '표현이 닫히고, CP의 비판으로 자신을 지키는 반응이 커질 수 있습니다.',
    },
    NP: {
      ifSelfRises: '충동이 앞에 서고, NP의 돌봄과 배려가 소홀해질 수 있습니다.',
      ifSelfFalls: '표현이 줄고, NP가 냉정하거나 내버려 둔 것처럼 읽힐 수 있습니다.',
    },
    A: {
      ifSelfRises: '충동과 즉흥이 커지고, A의 계획과 사실 점검이 흔들릴 수 있습니다.',
      ifSelfFalls: '마음이 닫히고, A의 판단을 미루는 것처럼 보일 수 있습니다.',
    },
    AC: {
      ifSelfRises: '자기 욕구가 앞에 서고, AC의 맞추기와 협조가 깨질 수 있습니다.',
      ifSelfFalls: '표현이 줄고, AC의 죄책과 순응만 남을 수 있습니다.',
    },
  },
  AC: {
    CP: {
      ifSelfRises: '순응과 죄책이 커지고, CP의 통제와 비판에 더 맞부딪히게 될 수 있습니다.',
      ifSelfFalls: '거절과 자기주장이 약해지고, CP의 기준을 맞추고 협상하는 일이 잘 안 될 수 있습니다.',
    },
    NP: {
      ifSelfRises: '맞추는 면이 커지고, NP가 남을 돌보고 나를 돌보는 힘이 소진될 수 있습니다.',
      ifSelfFalls: '협조가 약해지고, NP가 쌓아 온 관계의 신뢰가 흔들릴 수 있습니다.',
    },
    A: {
      ifSelfRises: '눈치가 앞에 서고, A의 사실 확인과 결단이 늦어질 수 있습니다.',
      ifSelfFalls: '순응이 약해지고, A가 계획대로 이어 가는 힘이 흔들릴 수 있습니다.',
    },
    FC: {
      ifSelfRises: '착한 역할이 커지고, FC의 즐거움과 표현이 막힐 수 있습니다.',
      ifSelfFalls: '순응이 약해지고, FC의 충동이나 반발로 새기 쉽습니다.',
    },
  },
};

const LINKAGE_BAND_LO = 4;
const LINKAGE_BAND_HI = 6;

/** 지금 상태의 큰 특징. 상향·하향 문장과 겹치지 않게 현재 짝만 말한다. */
const EGO_LINKAGE_NOW: Record<EgoScaleId, Partial<Record<EgoScaleId, string>>> = {
  CP: {
    NP: 'CP의 책임과 기준, NP의 돌봄과 격려가 함께 있습니다.',
    A: 'CP의 규범과 A의 사실 판단이 나란히 있습니다.',
    FC: 'CP의 규범과 FC의 활력과 표현이 같은 자리에 있습니다.',
    AC: 'CP의 기준과 AC의 순응과 협조가 이어져 있습니다.',
  },
  NP: {
    CP: 'NP의 돌봄과 격려, CP의 책임과 기준이 함께 있습니다.',
    A: 'NP의 공감과 돌봄, A의 사실과 계획이 나란히 있습니다.',
    FC: 'NP의 인정과 보호, FC의 놀이 표현이 같은 자리에 있습니다.',
    AC: 'NP의 배려와 AC의 순응이 이어져 있습니다.',
  },
  A: {
    CP: 'A의 논리와 사실, CP의 규범이 함께 있습니다.',
    NP: 'A의 분석과 계획, NP의 감정과 돌봄이 나란히 있습니다.',
    FC: 'A의 합리와 FC의 즐거움, 직감이 같은 자리에 있습니다.',
    AC: 'A의 효율과 사실, AC의 협조가 이어져 있습니다.',
  },
  FC: {
    CP: 'FC의 즉흥과 표현, CP의 책임과 규범이 함께 있습니다.',
    NP: 'FC의 충동과 표현, NP의 돌봄과 배려가 나란히 있습니다.',
    A: 'FC의 즉흥과 A의 계획, 사실 점검이 같은 자리에 있습니다.',
    AC: 'FC의 자기 욕구와 AC의 맞추기, 협조가 이어져 있습니다.',
  },
  AC: {
    CP: 'AC의 순응과 죄책, CP의 통제와 기준이 함께 있습니다.',
    NP: 'AC의 맞추기와 NP의 돌봄이 나란히 있습니다.',
    A: 'AC의 눈치와 순응, A의 사실 확인이 같은 자리에 있습니다.',
    FC: 'AC의 착한 역할과 FC의 즐거움, 표현이 이어져 있습니다.',
  },
};

function linkageInBand(stage: number): boolean {
  return stage >= LINKAGE_BAND_LO && stage <= LINKAGE_BAND_HI;
}

/** CP·NP, FC·AC는 한 단계만 움직여도 서로 영향을 받을 수 있다. */
function linkageClosePair(a: EgoScaleId, b: EgoScaleId): boolean {
  return (
    (a === 'CP' && b === 'NP') ||
    (a === 'NP' && b === 'CP') ||
    (a === 'FC' && b === 'AC') ||
    (a === 'AC' && b === 'FC')
  );
}

/**
 * 2단계 이상이면 높은 쪽이 낮은 쪽에 영향을 준다.
 * 그 높은 쪽이 권장 구간(4~6)이면 큰 영향은 아니다.
 * 맞붙은 짝(CP·NP, FC·AC)은 1단계 움직임에도 서로 영향을 받을 수 있다.
 */
function linkageRuleSentence(
  leftId: EgoScaleId,
  leftStage: number,
  rightId: EgoScaleId,
  rightStage: number,
): { text: string; showTrait: boolean } {
  const gap = Math.abs(leftStage - rightStage);
  const close = linkageClosePair(leftId, rightId);
  const higherId = leftStage >= rightStage ? leftId : rightId;
  const lowerId = leftStage >= rightStage ? rightId : leftId;
  const higherStage = Math.max(leftStage, rightStage);
  const lowerStage = Math.min(leftStage, rightStage);

  if (gap >= 2) {
    const lead = `높은 ${higherId}(${higherStage}단계)가 낮은 ${lowerId}(${lowerStage}단계)에 영향을 줍니다.`;
    if (linkageInBand(higherStage)) {
      return {
        text: `${lead} 다만 ${higherId}가 권장 구간에 있어, 큰 영향을 주지는 않습니다.`,
        showTrait: true,
      };
    }
    return {
      text: `${lead} ${higherId}는 권장 구간 밖에 있어, 그 영향이 더 커질 수 있습니다.`,
      showTrait: true,
    };
  }

  if (close) {
    if (gap === 0) {
      return {
        text: `${leftId}와 ${rightId}가 모두 ${leftStage}단계로 간격이 같습니다. 그래도 이 짝은 한 단계만 키우거나 줄여도 서로 영향을 받을 수 있습니다.`,
        showTrait: false,
      };
    }
    const mutual = `단계 차이는 1단계입니다. 그래도 ${leftId}와 ${rightId}는 한 단계만 키우거나 줄여도 서로 영향을 받을 수 있습니다.`;
    if (linkageInBand(higherStage)) {
      return {
        text: `${mutual} 다만 높은 ${higherId}가 권장 구간에 있어, 큰 영향을 주지는 않습니다.`,
        showTrait: true,
      };
    }
    return { text: mutual, showTrait: true };
  }

  if (gap === 0) {
    return {
      text: `${leftId}와 ${rightId}가 모두 ${leftStage}단계로 간격이 같아, 한쪽이 다른 쪽을 앞서 가리지는 않습니다.`,
      showTrait: false,
    };
  }
  return {
    text: `단계 차이는 1단계라, 높은 ${higherId}가 낮은 ${lowerId}를 크게 앞서 가리지는 않습니다.`,
    showTrait: false,
  };
}

function linkageNowLine(
  selfId: EgoScaleId,
  peerId: EgoScaleId,
  selfStage: Plus243Stage,
  peerStage: Plus243Stage,
  trait: string,
): string {
  const rule = linkageRuleSentence(selfId, selfStage, peerId, peerStage);
  const placed = `지금 ${selfId}는 ${selfStage}단계, ${peerId}는 ${peerStage}단계입니다.`;
  return `${trait} ${placed} ${rule.text}`;
}

function linkageMoveLine(
  direction: 'up' | 'down',
  selfId: EgoScaleId,
  peerId: EgoScaleId,
  peerStage: Plus243Stage,
  selfStage: Plus243Stage,
  trait: string,
): string {
  const rawNext = direction === 'up' ? selfStage + 1 : selfStage - 1;
  const next = Math.min(9, Math.max(1, rawNext));
  const rule = linkageRuleSentence(selfId, next, peerId, peerStage);
  const color = rule.showTrait ? ` 이때 ${trait}` : '';
  const nurture =
    direction === 'up' && selfStage < LINKAGE_BAND_LO && !rule.showTrait
      ? ` ${selfId}는 아직 낮아서, 조금 끌어올리는 편이 더 자연스럽습니다.`
      : '';
  return `${rule.text}${color}${nurture}`;
}

function buildEgogramLinkageRows(
  selfId: EgoScaleId,
  selfStage: Plus243Stage,
  peers: readonly EgoScalePeerStage[],
): EgogramLinkageRow[] {
  const rows: EgogramLinkageRow[] = [];
  for (const peer of peers) {
    const risk = EGO_LINKAGE_SHIFT[selfId]?.[peer.id];
    if (!risk) continue;
    const nowTrait = EGO_LINKAGE_NOW[selfId]?.[peer.id] ?? '';
    const upStage = Math.min(9, selfStage + 1);
    const downStage = Math.max(1, selfStage - 1);
    rows.push({
      peerId: peer.id,
      peerStage: peer.stage,
      selfStage,
      now: linkageNowLine(selfId, peer.id, selfStage, peer.stage, nowTrait),
      ifSelfRises: `① 만약에 ${selfId}가 ${upStage}단계로 높아지면, ${linkageMoveLine('up', selfId, peer.id, peer.stage, selfStage, risk.ifSelfRises)}`,
      ifSelfFalls: `② 만약에 ${selfId}가 ${downStage}단계로 줄어들면, ${linkageMoveLine('down', selfId, peer.id, peer.stage, selfStage, risk.ifSelfFalls)}`,
    });
  }
  return rows;
}

type PoleWatch = { high: string; low: string; even: string };

const EGO_POLE_WATCH: Record<EgoScaleId, { pos: PoleWatch; neg: PoleWatch }> = {
  CP: {
    pos: {
      high: '목표·책임·원칙이 뚜렷함. 기준 경직과 과한 요구 여부를 살펴 주십시오.',
      low: '건설적 자기관리·신뢰가 약함. 작은 기준부터 회복해 주십시오.',
      even: '긍정·부정 비율이 비슷함. 원칙과 비판을 함께 봐 주십시오.',
    },
    neg: {
      high: '비판·통제·경직 ↑ — 위축·반발·분노 폭발에 주의해 주십시오.',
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
      high: '방임·냉정·인정 부족 ↑ — 방치·거절로 느껴지지 않도록 주의해 주십시오.',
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
      high: '일관성 부족·주관 반응 ↑ — 약속·판단 신뢰가 흔들리지 않도록 주의해 주십시오.',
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
      high: '억압·폐쇄 또는 무책임 충동 ↑ — 반동·관계 파열에 주의해 주십시오.',
      low: '부정 비율이 낮아도 참은 감정이 한 번에 터지지 않는지 표현 주기를 살펴 주십시오.',
      even: '부정 비율이 긍정과 비슷함. 닫힘과 충동이 번갈아 나오지 않는지 주의해 주십시오.',
    },
  },
  AC: {
    pos: {
      high: '협력·경청·규칙 준수 — 관계 조율에 유용. 착한 역할만 유지하며 욕구를 잃지 않는지 봐 주십시오.',
      low: '협조·조율이 약함. 규칙 경시가 신뢰를 해치지 않도록 역할과 규칙을 다시 정해 주십시오.',
      even: '협조와 속박이 비슷함. 맞추기와 자기 욕구를 함께 확인해 주십시오.',
    },
    neg: {
      high: '죄책·자기속박·열등·적대 ↑ — 참다 폭발·위축에 주의해 주십시오.',
      low: '부정 비율이 낮아도 순응 뒤 말하지 못한 불만이 쌓이지 않는지 점검해 주십시오.',
      even: '부정 비율이 긍정과 비슷함. 내적 압박이 몸과 관계로 새지 않는지 주의해 주십시오.',
    },
  },
};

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
): string {
  const { posPct, negPct } = egoPolaritySharePercents(scale.positiveRaw, scale.negativeRaw);
  const pos = scale.positiveRaw;
  const neg = scale.negativeRaw;
  const gap = Math.abs(posPct - negPct);
  const watch = EGO_POLE_WATCH[scaleId];

  let diffPart: string;
  if (gap <= 8) {
    diffPart = `이번 검사 ${scaleId}는 긍정 ${pos}점(${posPct}%)·부정 ${neg}점(${negPct}%)으로 극성 차이가 크지 않습니다`;
  } else if (posPct > negPct) {
    diffPart = `이번 검사 ${scaleId}는 긍정 ${pos}점(${posPct}%)이 부정 ${neg}점(${negPct}%)보다 ${gap}%p 높아 건설적·밝은 면이 상대적으로 두드러집니다`;
  } else {
    diffPart = `이번 검사 ${scaleId}는 부정 ${neg}점(${negPct}%)이 긍정 ${pos}점(${posPct}%)보다 ${gap}%p 높아 주의·제약·비판 쪽 자아상이 상대적으로 강합니다`;
  }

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

export type EgoScalePeerStage = { id: EgoScaleId; stage: Plus243Stage };

/** 이고그램 특징 탭 · 개요(특성 + 이번 검사 눈여겨볼 포인트) */
export function buildEgoScaleOverviewContent(
  scaleId: EgoScaleId,
  scale: EgoOkScaleScore,
  entry: Plus243ScaleEntry,
  peers: readonly EgoScalePeerStage[] = [],
): EgoScaleOverviewContent {
  const polarityReadingTitle = `${scaleId}(긍정) · ${scaleId}(부정) 읽기`;
  const blocks: EgoScaleOverviewBlock[] = EGO_SCALE_OVERVIEW_STATIC[scaleId].map((b) => {
    if (b.title.startsWith('연계 이고그램')) {
      return {
        title: b.title,
        lines: [],
        linkage: {
          selfId: scaleId,
          rows: buildEgogramLinkageRows(scaleId, entry.tier.stage, peers),
        },
      };
    }
    const lines = [...b.lines];
    if (b.title === polarityReadingTitle) {
      lines.push(describePolarityReadingClosingLine(scaleId, scale));
    }
    return { title: b.title, lines };
  });

  const sessionLines: string[] = [];
  const seen = new Set<string>();

  const band = plus243StageBand(entry.tier.stage);
  const manualRole = band === 'normal' ? 'inRange' : band === 'deficit' ? 'low' : 'peak';
  const manual = buildManualNineStageInsight(scaleId, scale.raw, manualRole);
  const letter = entry.tier.letter;

  pushUnique(
    sessionLines,
    seen,
    `현재 ${entry.tier.stage}단계 - ${letter} · 합 ${scale.raw}점`,
  );

  const { posPct, negPct } = egoPolaritySharePercents(scale.positiveRaw, scale.negativeRaw);
  pushUnique(sessionLines, seen, poleWatchLine(scaleId, 'pos', posPct, negPct));
  pushUnique(sessionLines, seen, poleWatchLine(scaleId, 'neg', negPct, posPct));

  pushUnique(sessionLines, seen, manualTraitLineForOverview(scaleId, manual));

  blocks.push({
    title: '이번 검사 · 눈여겨볼 포인트',
    lines: sessionLines.slice(0, 8),
  });

  return { blocks };
}

export { EGO_SCALE_PATTERN_ORDER };