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
      ifSelfRises: '비판·통제가 돌봄·격려를 가려 위축·반발이 날 수 있음.',
      ifSelfFalls: '책임·기준이 약해 과보호·거절 불가만 두드러질 수 있음.',
    },
    A: {
      ifSelfRises: '정답·비판 압박으로 경청·합리 판단이 막힐 수 있음.',
      ifSelfFalls: '원칙 점검이 느슨해져 즉흥·일관성 부족과 섞일 수 있음.',
    },
    FC: {
      ifSelfRises: '자발·놀이를 틀리다 지적해 활력·표현이 줄 수 있음.',
      ifSelfFalls: '규범이 약해 충동·자기중심만 부각될 수 있음.',
    },
    AC: {
      ifSelfRises: '「해야 한다」가 순응·죄책을 키워 위축·뒤늦은 폭발이 날 수 있음.',
      ifSelfFalls: '기준이 흐려 맞추기만 하다 자기 욕구를 잃기 쉬움.',
    },
  },
  NP: {
    CP: {
      ifSelfRises: '과보호·거절 불가가 책임·기준을 흐리게 할 수 있음.',
      ifSelfFalls: '돌봄 부족이 냉정·비판적 톤을 키울 수 있음.',
    },
    A: {
      ifSelfRises: '감정 돌봄이 사실·계획 판단을 흐릴 수 있음.',
      ifSelfFalls: '공감 부족이 관계 신뢰를 깎을 수 있음.',
    },
    FC: {
      ifSelfRises: '과보호가 자발·놀이를 막을 수 있음.',
      ifSelfFalls: '인정 부족이 표현·활력을 닫을 수 있음.',
    },
    AC: {
      ifSelfRises: '거절 못 함이 순응·죄책만 키울 수 있음.',
      ifSelfFalls: '배려 약화가 거리두기·불안으로 이어질 수 있음.',
    },
  },
  A: {
    CP: {
      ifSelfRises: '논리·사실만 앞세워 규범이 차갑게 느껴질 수 있음.',
      ifSelfFalls: '판단 흔들림이 책임·기준을 약화할 수 있음.',
    },
    NP: {
      ifSelfRises: '분석 위주로 감정·돌봄이 메마를 수 있음.',
      ifSelfFalls: '계획 부족이 관계 지지를 불안하게 할 수 있음.',
    },
    FC: {
      ifSelfRises: '합리만으로 즐거움·직감을 누를 수 있음.',
      ifSelfFalls: '즉흥 대응이 충동과 섞일 수 있음.',
    },
    AC: {
      ifSelfRises: '효율·사실 위주로 협조가 기계적으로 보일 수 있음.',
      ifSelfFalls: '일관성 부족이 순응 불안을 키울 수 있음.',
    },
  },
  FC: {
    CP: {
      ifSelfRises: '즉흥·자기중심이 책임·규범을 깎을 수 있음.',
      ifSelfFalls: '억압·폐쇄가 비판적 방어를 키울 수 있음.',
    },
    NP: {
      ifSelfRises: '충동이 돌봄·배려를 소홀히 할 수 있음.',
      ifSelfFalls: '표현 억제가 냉정·방임으로 읽힐 수 있음.',
    },
    A: {
      ifSelfRises: '충동·즉흥이 계획·사실 점검을 흔들 수 있음.',
      ifSelfFalls: '닫힘이 판단 회피처럼 보일 수 있음.',
    },
    AC: {
      ifSelfRises: '자기 욕구 우선이 맞춤·협조를 깨뜨릴 수 있음.',
      ifSelfFalls: '억압이 죄책·순응만 남길 수 있음.',
    },
  },
  AC: {
    CP: {
      ifSelfRises: '순응·죄책이 자기비내만 키워 통제·비판에 더 맞설 수 있음.',
      ifSelfFalls: '거절·자기주장 부족이 기준·협상 실패로 이어질 수 있음.',
    },
    NP: {
      ifSelfRises: '맞추기만 하다 돌봄·자기 돌봄이 고갈될 수 있음.',
      ifSelfFalls: '협조 약화가 관계 신뢰를 해칠 수 있음.',
    },
    A: {
      ifSelfRises: '눈치만 보면 사실·결단이 늦어질 수 있음.',
      ifSelfFalls: '순응 부족이 계획 이행을 흔들 수 있음.',
    },
    FC: {
      ifSelfRises: '착한 역할이 즐거움·표현을 막을 수 있음.',
      ifSelfFalls: '순응 약화가 충동·반발로 새기 쉬움.',
    },
  },
};

const LINKAGE_BAND_LO = 4;

/** 움직인 뒤 단계와 상대 이고그램 단계의 차로 영향 크기를 적는다. */
function linkageInfluence(gap: number): string {
  if (gap <= 0) return '영향은 크지 않음';
  if (gap === 1) return '영향은 1단계 차로 약함';
  if (gap === 2) return '영향은 2단계 차로 보통';
  return `영향은 ${gap}단계 차로 큼`;
}

/**
 * 칸은 항상 그 짝만의 특징을 먼저 적고,
 * 올린·내린 뒤 단계와 상대 단계의 차를 본 다음 영향은 마지막에 둔다.
 */
function linkageMoveLine(
  direction: 'up' | 'down',
  selfId: EgoScaleId,
  peerId: EgoScaleId,
  peerStage: Plus243Stage,
  selfStage: Plus243Stage,
  risk: string,
): string {
  const rawNext = direction === 'up' ? selfStage + 1 : selfStage - 1;
  const next = Math.min(9, Math.max(1, rawNext));
  const gap = Math.abs(next - peerStage);
  const moved = direction === 'up' ? '올린 뒤' : '내린 뒤';
  const compare =
    gap === 0
      ? `${moved} ${selfId} ${next}단계, ${peerId} ${peerStage}단계와 같음.`
      : `${moved} ${selfId} ${next}단계, ${peerId} ${peerStage}단계보다 ${gap}단계 ${next > peerStage ? '높음' : '낮음'}.`;
  const prefer =
    direction === 'up' && selfStage < LINKAGE_BAND_LO
      ? ' 지금은 낮아 올리는 편이 바람직함.'
      : '';
  return `${risk} ${compare} ${linkageInfluence(gap)}.${prefer}`;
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
    rows.push({
      peerId: peer.id,
      peerStage: peer.stage,
      selfStage,
      ifSelfRises: linkageMoveLine('up', selfId, peer.id, peer.stage, selfStage, risk.ifSelfRises),
      ifSelfFalls: linkageMoveLine('down', selfId, peer.id, peer.stage, selfStage, risk.ifSelfFalls),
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