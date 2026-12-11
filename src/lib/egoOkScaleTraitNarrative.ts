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
        '비판적 부모(CP)는 가치·규범·책임·도덕을 대표하는 부모 자아입니다.',
        '내담자가 스스로와 타인에게 어떤 「기준」을 요구하는지, 비판·통제가 관계·일상에 어떻게 스며드는지 봅니다.',
        '「옳고 그름」「해야 한다」는 메시지가 자기에게만인지, 타인에게도 강하게 전달되는지 구분합니다.',
      ],
    },
    {
      title: 'CP(긍정) · CP(부정) 읽기',
      lines: [
        'CP(긍정): 목표·책임·원칙·규범·완결성 — 건설적 자기관리·신뢰·시민의식을 나타냅니다.',
        'CP(부정): 비판·통제·경직·방어·분노 — 권위·간섭·수용 거부·좌절 시 폭발을 나타냅니다.',
        '합산 CP는 긍정+부정의 합이며, 한 쪽이 뚜렷하면 그쪽의 특성 및 경험을 먼저 탐색합니다.',
      ],
    },
    {
      title: '연계 이고그램간의 관계 및단서',
      lines: [],
    },
  ],
  NP: [
    {
      title: '특성 및 상담 포인트',
      lines: [
        '양육적 부모(NP)는 돌봄·공감·격려·보호·헌신을 담당합니다.',
        '타인을 인정하고 정서적으로 지지하는 능력, 거절·경계 설정의 어려움을 함께 봅니다.',
      ],
    },
    {
      title: 'NP(긍정) · NP(부정) 읽기',
      lines: [
        'NP(긍정): 배려·원조·온화·헌신 — 관계를 따뜻하게 유지하려는 면입니다.',
        'NP(부정): 방임·냉정·인정 부족 — 감정 거리두기·돌봄 회피로 읽힐 수 있습니다.',
      ],
    },
    {
      title: '연계 이고그램간의 관계 및단서',
      lines: [],
    },
  ],
  A: [
    {
      title: '특성 및 상담 포인트',
      lines: [
        '성인 자아(A)는 이성·합리·판단·계획·사실 수집을 담당합니다.',
        '감정·충동과 얼마나 분리해 문제를 풀려 하는지, 판단의 일관성·신뢰를 봅니다.',
      ],
    },
    {
      title: 'A(긍정) · A(부정) 읽기',
      lines: [
        'A(긍정): 경청·합리·결단·계획 — 사실 기반 문제 해결을 나타냅니다.',
        'A(부정): 일관성 부족·즉흥·주관 — 그때그때 반응·신뢰 저하로 연결될 수 있습니다.',
      ],
    },
    {
      title: '연계 이고그램간의 관계 및단서',
      lines: [],
    },
  ],
  FC: [
    {
      title: '특성 및 상담 포인트',
      lines: [
        '자유로운 아이(FC)는 창의·직감·놀이·자발·감정 표현을 담당합니다.',
        '즐거움·새로움에 대한 개방성, 충동·자기중심과의 경계를 봅니다.',
      ],
    },
    {
      title: 'FC(긍정) · FC(부정) 읽기',
      lines: [
        'FC(긍정): 개방·창조·적극·직감 — 활력·유머·창의를 나타냅니다.',
        'FC(부정): 억압·폐쇄·무책임 충동 — 스트레스 누적·반동 행동과 연결해 볼 수 있습니다.',
      ],
    },
    {
      title: '연계 이고그램간의 관계 및단서',
      lines: [],
    },
  ],
  AC: [
    {
      title: '특성 및 상담 포인트',
      lines: [
        '순응하는 아이(AC)는 협조·타협·규칙 준수·타인 기대 부응을 담당합니다.',
        '「착한 아이」 역할, 죄책감·자기비하, 말하지 못한 욕구불만·불안을 봅니다.',
      ],
    },
    {
      title: 'AC(긍정) · AC(부정) 읽기',
      lines: [
        'AC(긍정): 협력·경청·규칙 준수 — 관계 조율·팀워크를 나타냅니다.',
        'AC(부정): 죄책감·자기속박·열등감·적대 — 내적 압박·과민으로 읽힐 수 있습니다.',
      ],
    },
    {
      title: '연계 이고그램간의 관계 및단서',
      lines: [],
    },
  ],
};

export type EgoScaleOverviewBlock = {
  title: string;
  lines: string[];
};

export type EgoScaleOverviewContent = {
  blocks: EgoScaleOverviewBlock[];
};

type EnergyBand = 'high' | 'mid' | 'low';

function energyBand(stage: number): EnergyBand {
  if (stage >= 7) return 'high';
  if (stage <= 3) return 'low';
  return 'mid';
}

function bandMark(band: EnergyBand): string {
  if (band === 'high') return '↑';
  if (band === 'low') return '↓';
  return '·';
}

const EGO_PAIR_FACE: Record<EgoScaleId, Record<EnergyBand, string>> = {
  CP: {
    high: '규범·책임·권위가 강합니다',
    mid: '규범과 책임이 권장 구간에 있습니다',
    low: '기준·완결·책임감이 약합니다',
  },
  NP: {
    high: '돌봄·공감·헌신이 큽니다',
    mid: '돌봄과 경계가 권장 구간에 있습니다',
    low: '인정·격려·온기가 부족합니다',
  },
  A: {
    high: '이성·계획·사실 판단이 앞섭니다',
    mid: '판단과 감정이 권장 구간에서 함께 있습니다',
    low: '사실 수집·일관된 판단이 약합니다',
  },
  FC: {
    high: '자발·놀이·감정 표현이 큽니다',
    mid: '창의와 충동이 권장 구간에 있습니다',
    low: '즐거움·자발 표현이 억압되어 있습니다',
  },
  AC: {
    high: '순응·눈치·규칙 준수가 큽니다',
    mid: '협조와 자기주장이 권장 구간에 있습니다',
    low: '협력은 약하고 자기중심이 두드러질 수 있습니다',
  },
};

const EGO_PAIR_CAUTION: Record<EgoScaleId, Record<EnergyBand, string>> = {
  CP: {
    high: '비판·통제로 상대가 위축·반발하지 않도록 강도를 낮춥니다',
    mid: '원칙이 잔소리로 번지지 않는지 말투를 점검합니다',
    low: '흐린 기준 때문에 신뢰와 완결이 흔들리지 않도록 작은 약속부터 지킵니다',
  },
  NP: {
    high: '과보호·거절 불가가 상대의 자율과 자신의 소진을 만들지 않는지 봅니다',
    mid: '돌봄이 경계를 흐리지 않는지 확인합니다',
    low: '차가운 거리두기가 관계의 온기를 빼앗지 않는지 살핍니다',
  },
  A: {
    high: '논리만 앞서 감정·관계가 메마르지 않도록 속도를 늦춥니다',
    mid: '사실 판단이 공감을 밀어내지 않는지 봅니다',
    low: '즉흥·주관이 신뢰를 떨어뜨리지 않도록 사실과 계획을 한 가지씩 붙입니다',
  },
  FC: {
    high: '충동·자기중심이 약속과 관계를 해치지 않는지 멈춤을 둡니다',
    mid: '놀이·자유가 무책임으로 번지지 않는지 봅니다',
    low: '억압된 감정이 신체화·갑작스런 반동으로 나오지 않는지 표현 통로를 엽니다',
  },
  AC: {
    high: '참기만 하다 터지거나, 죄책·자기비하가 쌓이지 않는지 욕구를 말로 꺼냅니다',
    mid: '협조가 자기 포기로 기울지 않는지 봅니다',
    low: '규칙 경시·반발이 협조와 신뢰를 깨지 않는지 경계를 다시 정합니다',
  },
};

/** 현재 이고그램 단계로, 나머지 4개와 짝을 지어 복합 특징·주의 */
export function describeEgogramPairLine(
  selfId: EgoScaleId,
  selfStage: Plus243Stage,
  otherId: EgoScaleId,
  otherStage: Plus243Stage,
): string {
  const selfBand = energyBand(selfStage);
  const otherBand = energyBand(otherStage);
  const caution =
    selfBand !== 'mid' ? EGO_PAIR_CAUTION[selfId][selfBand] : EGO_PAIR_CAUTION[otherId][otherBand];
  return `${selfId}${bandMark(selfBand)}·${otherId}${bandMark(otherBand)}: ${EGO_PAIR_FACE[selfId][selfBand]}. ${EGO_PAIR_FACE[otherId][otherBand]}. 주의 — ${caution}.`;
}

type PoleWatch = { high: string; low: string; even: string };

const EGO_POLE_WATCH: Record<EgoScaleId, { pos: PoleWatch; neg: PoleWatch }> = {
  CP: {
    pos: {
      high: '목표·책임·원칙이 뚜렷합니다. 긍정 쪽이 커도 기준이 경직되면 자기·타인에게 과한 요구가 될 수 있으니 강도를 살핍니다.',
      low: '건설적 자기관리·신뢰가 약합니다. 책임과 완결이 흐려지지 않도록 작은 기준부터 회복하는 편이 안전합니다.',
      even: '긍정 특성이 부정과 비슷합니다. 원칙은 지키되 비판으로 번지지 않게 양쪽을 함께 봅니다.',
    },
    neg: {
      high: '비판·통제·경직이 커지면 관계 위축·반발·분노 폭발로 이어질 수 있어 조심합니다.',
      low: '부정 특성이 낮아 보여도, 억누른 비판이 나중에 터지지 않는지 표현 방식을 점검합니다.',
      even: '부정 비율이 긍정과 비슷합니다. 통제·방어가 은근히 쌓이지 않는지 주의합니다.',
    },
  },
  NP: {
    pos: {
      high: '배려·헌신이 따뜻합니다. 다만 거절을 못하면 과보호와 소진으로 기울 수 있으니 경계를 함께 봅니다.',
      low: '돌봄·격려가 약합니다. 관계가 메마르지 않도록 인정 한 가지를 의식적으로 표현합니다.',
      even: '긍정 돌봄과 부정 거리두기가 비슷합니다. 온기와 경계가 한쪽으로 치우치지 않는지 살핍니다.',
    },
    neg: {
      high: '방임·냉정·인정 부족이 커지면 상대가 방치·거절로 느낄 수 있어 조심합니다.',
      low: '부정 쪽이 작아도, 도와주려는 마음이 거절 불능으로 번지지 않는지 봅니다.',
      even: '부정 비율이 긍정과 비슷합니다. 감정 거리두기가 습관이 되지 않는지 주의합니다.',
    },
  },
  A: {
    pos: {
      high: '경청·계획·사실 판단이 강점입니다. 논리만 앞서 감정 신호를 놓치지 않도록 속도를 조절합니다.',
      low: '합리·결단이 약합니다. 즉흥 결정이 신뢰를 떨어뜨리지 않게 사실 하나를 먼저 확인합니다.',
      even: '긍정 판단과 부정 즉흥이 비슷합니다. 계획과 감정 반응을 같은 무게로 점검합니다.',
    },
    neg: {
      high: '일관성 부족·주관적 반응이 커지면 약속과 판단 신뢰가 흔들릴 수 있어 조심합니다.',
      low: '부정 쪽이 작아도, 사실만 모아 공감이 비지 않는지 관계 장면을 함께 봅니다.',
      even: '부정 비율이 긍정과 비슷합니다. 그때그때 반응이 계획을 밀어내지 않는지 주의합니다.',
    },
  },
  FC: {
    pos: {
      high: '개방·창의·활력이 드러납니다. 자발이 충동·무책임으로 번지지 않도록 멈춤을 둡니다.',
      low: '즐거움·표현이 약합니다. 억압이 길어지면 무기력으로 이어질 수 있으니 작은 놀이·선택을 엽니다.',
      even: '긍정 활력과 부정 억압이 비슷합니다. 자유와 책임을 함께 봅니다.',
    },
    neg: {
      high: '억압·폐쇄 또는 무책임 충동이 커지면 스트레스 반동·관계 파열이 날 수 있어 조심합니다.',
      low: '부정 쪽이 작아도, 참은 감정이 한 번에 터지지 않는지 표현 주기를 살핍니다.',
      even: '부정 비율이 긍정과 비슷합니다. 닫힘과 충동이 번갈아 나오지 않는지 주의합니다.',
    },
  },
  AC: {
    pos: {
      high: '협력·경청·규칙 준수가 관계 조율에 도움이 됩니다. 착한 역할만 유지하다 욕구를 잃지 않는지 봅니다.',
      low: '협조·조율이 약합니다. 규칙 경시가 신뢰와 팀워크를 해치지 않도록 경계를 다시 정합니다.',
      even: '긍정 협조와 부정 속박이 비슷합니다. 맞추기와 자기 욕구를 함께 확인합니다.',
    },
    neg: {
      high: '죄책·자기속박·열등·적대가 커지면 참다 폭발하거나 위축될 수 있어 조심합니다.',
      low: '부정 쪽이 작아도, 눈치와 순응 뒤에 말하지 못한 불만이 쌓이지 않는지 점검합니다.',
      even: '부정 비율이 긍정과 비슷합니다. 내적 압박이 몸과 관계로 새지 않는지 주의합니다.',
    },
  },
};

function poleWatchLine(scaleId: EgoScaleId, pole: 'pos' | 'neg', pct: number, otherPct: number): string {
  const label = pole === 'pos' ? '긍정' : '부정';
  const copy = EGO_POLE_WATCH[scaleId][pole];
  const tone = pct > otherPct + 8 ? copy.high : otherPct > pct + 8 ? copy.low : copy.even;
  return `${scaleId}(${label})(${pct}%): ${tone}`;
}

export type EgoScalePeerStage = { id: EgoScaleId; stage: Plus243Stage };

/** 이고그램 특징 탭 · 개요(특성 + 이번 검사 눈여겨볼 포인트) */
export function buildEgoScaleOverviewContent(
  scaleId: EgoScaleId,
  scale: EgoOkScaleScore,
  entry: Plus243ScaleEntry,
  peers: readonly EgoScalePeerStage[] = [],
): EgoScaleOverviewContent {
  const blocks: EgoScaleOverviewBlock[] = EGO_SCALE_OVERVIEW_STATIC[scaleId].map((b) => ({
    title: b.title,
    lines: b.title.startsWith('연계 이고그램')
      ? peers.map((peer) => describeEgogramPairLine(scaleId, entry.tier.stage, peer.id, peer.stage))
      : [...b.lines],
  }));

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

  const pos = scale.positiveRaw;
  const neg = scale.negativeRaw;
  const posPct = Math.round((pos / 25) * 100);
  const negPct = Math.round((neg / 25) * 100);
  pushUnique(sessionLines, seen, poleWatchLine(scaleId, 'pos', posPct, negPct));
  pushUnique(sessionLines, seen, poleWatchLine(scaleId, 'neg', negPct, posPct));

  pushUnique(sessionLines, seen, manualTraitLineForOverview(scaleId, manual));
  if (manual.strengths[0]) pushUnique(sessionLines, seen, `강점 활용: ${manual.strengths[0]}`);
  if (manual.cautions[0]) pushUnique(sessionLines, seen, `주의·개입: ${manual.cautions[0]}`);

  for (const hint of buildPlus243StageGuidance(scaleId, entry.tier.stage).slice(0, 1)) {
    pushUnique(sessionLines, seen, hint);
  }

  blocks.push({
    title: '이번 검사 · 눈여겨볼 포인트',
    lines: sessionLines.slice(0, 8),
  });

  return { blocks };
}

export { EGO_SCALE_PATTERN_ORDER };