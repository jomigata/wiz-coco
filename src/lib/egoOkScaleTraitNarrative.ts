import { EGO_ENERGY_DISPLAY_NAMES } from '@/lib/egogramEnergyStageComments';
import {
  EGO_SCALE_PATTERN_ORDER,
  formatCurrentStageLeadIn,
  plus243StageBand,
  plus243StageBandLabel,
  plus243TierToAscii,
  rawScoreToPlus243Tier,
  type Plus243ScaleEntry,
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
  let text = manual.trait.trim();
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
        'CP(긍정): 목표·책임·원칙·규범·완결성 — 건설적 자기관리·신뢰·시민의식 쪽입니다.',
        'CP(부정): 비판·통제·경직·방어·분노 — 권위·간섭·수용 거부·좌절 시 폭발 쪽입니다.',
        '합산 CP는 두 극의 조합이며, 한 극이 뚜렷하면 그쪽 문항·경험을 먼저 탐색합니다.',
      ],
    },
    {
      title: '연계 이고그램 · 관계 단서',
      lines: [
        'CP↑·NP↓: 엄격·여유 부족, 돌봄·인정이 약해 보일 수 있습니다.',
        'CP↑·FC↑: 규범과 충동·자유 사이 긴장 — 감정 폭발·무책임 행동과 함께 볼 수 있습니다.',
        'CP↑·AC↑: 순응 뒤 억누른 반동·폭발, 또는 과도한 자기비판으로 이어질 수 있습니다.',
      ],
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
      title: '연계 이고그램 · 관계 단서',
      lines: [
        'NP↑·CP↑: 「잔소리+과보호」처럼 보이거나, 기준이 높은데 돌봄도 과할 수 있습니다.',
        'NP↑·AC↑: 타인 눈치·순응과 헌신이 겹쳐 소진·공허감을 만드는 패턴을 의심합니다.',
      ],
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
        'A(긍정): 경청·합리·결단·계획 — 사실 기반 문제 해결 쪽입니다.',
        'A(부정): 일관성 부족·즉흥·주관 — 그때그때 반응·신뢰 저하로 연결될 수 있습니다.',
      ],
    },
    {
      title: '연계 이고그램 · 관계 단서',
      lines: [
        'A↑·FC↓: 일·논리 쪽으로만 치우쳐 관계·놀이·감정이 메말라 보일 수 있습니다.',
        'A↓·FC↑: 충동·감정 주도에 판단이 휘둘릴 수 있습니다.',
      ],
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
        'FC(긍정): 개방·창조·적극·직감 — 활력·유머·창의 쪽입니다.',
        'FC(부정): 억압·폐쇄·무책임 충동 — 스트레스 누적·반동 행동과 연결해 볼 수 있습니다.',
      ],
    },
    {
      title: '연계 이고그램 · 관계 단서',
      lines: [
        'FC↑·CP↑: 통제와 자유의 충돌, 규칙 위반·감정 폭발을 점검합니다.',
        'FC↓·AC↑: 순응·억압 뒤 우울·신체화·은근한 반항이 있을 수 있습니다.',
      ],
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
        'AC(긍정): 협력·경청·규칙 준수 — 관계 조율·팀워크 쪽입니다.',
        'AC(부정): 죄책감·자기속박·열등감·적대 — 내적 압박·과민으로 읽힐 수 있습니다.',
      ],
    },
    {
      title: '연계 이고그램 · 관계 단서',
      lines: [
        'AC↑·CP↑: 억누른 순응 + 엄격한 초자아 — 참다 터지는 패턴을 의심합니다.',
        'AC↓·FC↑: 자기중심·규칙 경시와 함께 사회성·협조 이슈를 봅니다.',
      ],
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

/** 척도별 특징 탭 · 개요(척도 특성 + 이번 검사 눈여겨볼 포인트) */
export function buildEgoScaleOverviewContent(
  scaleId: EgoScaleId,
  scale: EgoOkScaleScore,
  entry: Plus243ScaleEntry,
  posItemNos: readonly number[],
  negItemNos: readonly number[],
): EgoScaleOverviewContent {
  const blocks: EgoScaleOverviewBlock[] = EGO_SCALE_OVERVIEW_STATIC[scaleId].map((b) => ({
    title: b.title,
    lines: [...b.lines],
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
    `현재 ${entry.tier.stage}단계 - ${letter} · 합 ${scale.raw}점 - ${letter}`,
  );

  const pos = scale.positiveRaw;
  const neg = scale.negativeRaw;
  const posPct = Math.round((pos / 25) * 100);
  const negPct = Math.round((neg / 25) * 100);
  if (posPct > negPct + 8) {
    pushUnique(
      sessionLines,
      seen,
      `${scaleId}-긍정(${posPct}%)이 ${scaleId}-부정(${negPct}%)보다 큼 — 건설적·밝은 특성을 먼저 탐색합니다.`,
    );
  } else if (negPct > posPct + 8) {
    pushUnique(
      sessionLines,
      seen,
      `${scaleId}-부정(${negPct}%)이 ${scaleId}-긍정(${posPct}%)보다 큼 — 주의·비판·제약 쪽 특성을 먼저 탐색합니다.`,
    );
  } else {
    pushUnique(
      sessionLines,
      seen,
      `${scaleId}-긍정(${posPct}%) / ${scaleId}-부정(${negPct}%) 비율이 비슷함 — 양 특성을 함께 다룹니다.`,
    );
  }

  pushUnique(sessionLines, seen, manualTraitLineForOverview(scaleId, manual));
  if (manual.strengths[0]) pushUnique(sessionLines, seen, `강점 활용: ${manual.strengths[0]}`);
  if (manual.cautions[0]) pushUnique(sessionLines, seen, `주의·개입: ${manual.cautions[0]}`);

  for (const hint of buildPlus243StageGuidance(scaleId, entry.tier.stage).slice(0, 1)) {
    pushUnique(sessionLines, seen, hint);
  }

  const posCrit = aggregateScaleCriteria(posItemNos);
  const negCrit = aggregateScaleCriteria(negItemNos);
  const tip = posCrit.tipLines[0] ?? negCrit.tipLines[0];
  if (tip) pushUnique(sessionLines, seen, `문항 기준 활용: ${tip}`);

  blocks.push({
    title: '이번 검사 · 눈여겨볼 포인트',
    lines: sessionLines.slice(0, 7),
  });

  return { blocks };
}

export { EGO_SCALE_PATTERN_ORDER };