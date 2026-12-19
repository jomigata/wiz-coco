import {
  EGO_SCALE_PATTERN_ORDER,
  formatPlus243PatternLabel,
  plus243StageBand,
  plus243StageBandLabel,
  rawScoreToPlus243Tier,
  type Plus243Letter,
  type Plus243Stage,
} from '@/lib/egogram243Plus';
import { buildTraitOverviewPlainStrengthsWeaknesses } from '@/lib/egoOkTraitOverviewSummary';
import { egoPolaritySharePercents } from '@/lib/egoOkScaleTraitNarrative';
import type { EgoOkReport, EgoScaleId } from '@/lib/egoOkScoring';

export const HEART_CREW_SECTION_TITLE = '나 안의 다섯 크루';
export const HEART_CREW_SECTION_SUBTITLE = '에고그램 다섯 자아가 한 장면으로';
export const HEART_CREW_DISCLAIMER =
  '※ 기억을 돕는 비유 그림이며, 성격을 단정하지 않습니다. 숫자·단계는 검사 점수를 반영합니다.';

/** 무대 왼쪽→오른쪽 (참고 포스터와 동일) */
export const HEART_CREW_DISPLAY_ORDER: EgoScaleId[] = ['FC', 'CP', 'NP', 'A', 'AC'];

export type CrewPlatformLevel = 1 | 2 | 3;

export type CrewVisualRole = 'lead' | 'balanced' | 'support' | 'soft-edge';

export type HeartCrewPropId =
  | 'thermos'
  | 'blanket'
  | 'lantern'
  | 'sketchbook'
  | 'rulebook'
  | 'tablet'
  | 'folded-hands'
  | 'hearts'
  | 'leaves';

export type HeartCrewMember = {
  id: EgoScaleId;
  label: string;
  /** CP / NP … */
  code: string;
  raw: number;
  tierLabel: string;
  stage: Plus243Stage;
  stageBandLabel: string;
  platformLevel: CrewPlatformLevel;
  role: CrewVisualRole;
  /** 0.62 ~ 1.12 — 단계·주력·약점 반영 */
  figureScale: number;
  /** 0.55 ~ 1 — 약점은 더 어둡게 */
  luminance: number;
  /** 무대 x 오프셋 −1…1 */
  xBias: number;
  zRank: number;
  props: HeartCrewPropId[];
  poseLine: string;
  scoreLine: string;
};

export type HeartCrewScene = {
  sceneKey: string;
  patternCode: string;
  patternAscii: string;
  title: string;
  subtitle: string;
  narrative: string;
  counselBridge: string;
  leadIds: EgoScaleId[];
  softEdgeIds: EgoScaleId[];
  members: HeartCrewMember[];
  posterTextureSrc: string;
};

const SCALE_LABEL: Record<EgoScaleId, string> = {
  CP: '비판적 부모',
  NP: '양육적 부모',
  A: '성인',
  FC: '자유로운 아이',
  AC: '순응하는 아이',
};

const LETTER_TO_PLATFORM: Record<Plus243Letter, CrewPlatformLevel> = {
  A: 3,
  B: 2,
  C: 1,
};

const BASE_PROPS: Record<EgoScaleId, HeartCrewPropId[]> = {
  FC: ['sketchbook', 'lantern'],
  CP: ['rulebook'],
  NP: ['thermos', 'blanket', 'hearts'],
  A: ['tablet'],
  AC: ['folded-hands'],
};

function platformLevelForLetter(letter: Plus243Letter): CrewPlatformLevel {
  return LETTER_TO_PLATFORM[letter];
}

function negPct(report: EgoOkReport, id: EgoScaleId): number {
  const scale = report.egogram.find((s) => s.id === id)!;
  return egoPolaritySharePercents(scale.positiveRaw, scale.negativeRaw).negPct;
}

type ScaleRow = {
  id: EgoScaleId;
  raw: number;
  stage: Plus243Stage;
  tierLabel: string;
  letter: Plus243Letter;
};

function scaleRows(report: EgoOkReport): ScaleRow[] {
  return EGO_SCALE_PATTERN_ORDER.map((id) => {
    const scale = report.egogram.find((s) => s.id === id)!;
    const tier = rawScoreToPlus243Tier(scale.raw);
    return {
      id,
      raw: scale.raw,
      stage: tier.stage,
      tierLabel: formatPlus243PatternLabel(tier),
      letter: tier.letter,
    };
  });
}

function pickLead(rows: ScaleRow[]): EgoScaleId[] {
  const maxStage = Math.max(...rows.map((r) => r.stage));
  const highs = rows.filter((r) => r.stage === maxStage);
  if (highs.length === 1) return [highs[0]!.id];
  const priority: EgoScaleId[] = ['NP', 'CP', 'A', 'FC', 'AC'];
  const sorted = [...highs].sort((a, b) => priority.indexOf(a.id) - priority.indexOf(b.id));
  return sorted.map((r) => r.id);
}

function pickSoftEdge(rows: ScaleRow[]): EgoScaleId[] {
  const minStage = Math.min(...rows.map((r) => r.stage));
  if (rows.every((r) => r.stage === minStage)) return [];
  const lows = rows.filter((r) => r.stage === minStage);
  if (lows.length === 1) return [lows[0]!.id];
  const edgePriority: EgoScaleId[] = ['FC', 'AC', 'A', 'CP', 'NP'];
  const sorted = [...lows].sort((a, b) => edgePriority.indexOf(a.id) - edgePriority.indexOf(b.id));
  return sorted.slice(0, 2).map((r) => r.id);
}

function roleFor(
  id: EgoScaleId,
  leadIds: EgoScaleId[],
  softEdgeIds: EgoScaleId[],
): CrewVisualRole {
  if (leadIds.includes(id)) return 'lead';
  if (softEdgeIds.includes(id)) return 'soft-edge';
  const child = id === 'FC' || id === 'AC';
  if (child && !leadIds.includes(id)) return 'support';
  return 'balanced';
}

function figureScaleFor(stage: Plus243Stage, role: CrewVisualRole): number {
  const stageNorm = (stage - 1) / 8;
  const base = 0.72 + stageNorm * 0.28;
  if (role === 'lead') return Math.min(1.12, base + 0.1);
  if (role === 'soft-edge') return Math.max(0.62, base - 0.12);
  return base;
}

function luminanceFor(role: CrewVisualRole, neg: number): number {
  let v = 1;
  if (role === 'lead') v = 1.05;
  if (role === 'soft-edge') v = 0.72;
  if (role === 'support') v = 0.88;
  if (neg >= 55) v -= 0.08;
  return Math.min(1.08, Math.max(0.55, v));
}

function xBiasFor(id: EgoScaleId, role: CrewVisualRole): number {
  if (role === 'lead') return 0;
  if (role === 'soft-edge') {
    if (id === 'FC') return -0.35;
    if (id === 'AC') return 0.35;
    return id === 'CP' ? -0.15 : 0.15;
  }
  const slot: Record<EgoScaleId, number> = { FC: -0.42, CP: -0.22, NP: 0, A: 0.22, AC: 0.42 };
  return slot[id];
}

function zRankFor(role: CrewVisualRole, stage: Plus243Stage): number {
  const base = stage;
  if (role === 'lead') return base + 20;
  if (role === 'soft-edge') return base - 5;
  return base;
}

function propsFor(id: EgoScaleId, role: CrewVisualRole, neg: number): HeartCrewPropId[] {
  const base = [...BASE_PROPS[id]];
  if (role === 'lead' && id === 'NP' && !base.includes('hearts')) base.push('hearts');
  if (role === 'soft-edge' && id === 'FC') {
    if (!base.includes('lantern')) base.push('lantern');
  }
  if (id === 'CP' && neg >= 52) {
    return base.filter((p) => p !== 'rulebook').concat('rulebook');
  }
  if (id === 'NP' && role === 'lead') return ['thermos', 'blanket', 'hearts', 'leaves'];
  return base;
}

function poseLineFor(id: EgoScaleId, role: CrewVisualRole, report: EgoOkReport): string {
  const neg = negPct(report, id);
  if (role === 'lead' && id === 'NP') {
    return '큰 보온병·담요를 들고 주변을 살피며 주력 에너지를 보여 줍니다.';
  }
  if (role === 'soft-edge' && id === 'FC') {
    return '의자 끝이나 창가에서 작은 랜턴을 만지작거리며, 한 단계만 더 켜 볼 여지를 남깁니다.';
  }
  if (role === 'balanced' || role === 'support') {
    if (id === 'CP') {
      return neg >= 52
        ? '규칙 카드를 들었지만 과도한 경직 없이 균형을 잡습니다.'
        : '책을 든 정돈된 자세로 B구간의 안정감을 지킵니다.';
    }
    if (id === 'A') return '태블릿을 보며 이치를 정리하는 차분한 자세입니다.';
    if (id === 'AC') return '손을 모은 조심스러운 자세로 맞춤 에너지를 보여 줍니다.';
    if (id === 'FC') return '스케치북에 감정을 조용히 옮기는 모습입니다.';
    if (id === 'NP') return '따뜻한 음료를 나누려는 작은 몸짓입니다.';
  }
  return `${SCALE_LABEL[id]} 에너지가 이 장면에서 자리 잡습니다.`;
}

function buildNarrative(
  report: EgoOkReport,
  leadIds: EgoScaleId[],
  softEdgeIds: EgoScaleId[],
): { narrative: string; counselBridge: string } {
  const leadText = leadIds.map((id) => `${id}`).join('·');
  const softText = softEdgeIds.map((id) => `${id}`).join('·');
  const pattern = report.pattern243Plus.codeAscii || report.patternCode;
  const { strengths, weaknesses } = buildTraitOverviewPlainStrengthsWeaknesses(report);

  let narrative =
    `${report.patternCode}형(${pattern}) 무대에서는 ` +
    (leadIds.length === 1
      ? `${leadIds[0]}가 전면에 서 있고`
      : `${leadText}가 같은 높이로 앞에 서 있으며`) +
    (softEdgeIds.length
      ? `, ${softText}는 가장자리에서 조용히 빛을 키울 여지를 남깁니다.`
      : `, 다섯 자아가 한 높이의 장면입니다.`);

  if (leadIds.includes('NP') && softEdgeIds.includes('FC')) {
    narrative +=
      ' 지금은 NP가 많은 짐을 대신 들고 있어 FC가 작게 접혀 있는 장면으로 읽을 수 있습니다.';
  }

  const counselBridge =
    softEdgeIds.length === 1 && softEdgeIds[0] === 'FC'
      ? `${softEdgeIds[0]}를 한 단계만 키우면 — 놀이·표현·칭찬 한 가지를 스스로에게 허용 — ${weaknesses ? '단점 흐름과도 맞닿습니다.' : '균형이 살아납니다.'}`
      : leadIds.length && softEdgeIds.length
        ? `주력 ${leadIds[0]}는 유지하되, ${softEdgeIds[0]} 축을 한 단계만 올려 보는 상담 주제를 이어가면 좋습니다.`
        : strengths
          ? `강점(${strengths.slice(0, 40)}…)을 살리며 한 축만 조정해 봅니다.`
          : '권장 구간 안에서 맞추고 싶은 자아 하나만 고릅니다.';

  return { narrative, counselBridge };
}

function sceneKeyFrom(report: EgoOkReport, rows: ScaleRow[], leadIds: EgoScaleId[], softIds: EgoScaleId[]): string {
  const stageSig = rows.map((r) => `${r.id}${r.stage}`).join('-');
  return `crew-${report.patternCode}-${leadIds.join('') || 'flat'}-low${softIds.join('') || 'none'}-${stageSig}`.replace(
    /[^a-zA-Z0-9-]/g,
    '',
  );
}

export function buildHeartCrewScene(report: EgoOkReport): HeartCrewScene {
  const rows = scaleRows(report);
  const leadIds = pickLead(rows);
  const softEdgeIds = pickSoftEdge(rows);

  const members: HeartCrewMember[] = HEART_CREW_DISPLAY_ORDER.map((id) => {
    const row = rows.find((r) => r.id === id)!;
    const role = roleFor(id, leadIds, softEdgeIds);
    const neg = negPct(report, id);
    const stageBand = plus243StageBand(row.stage);
    return {
      id,
      label: SCALE_LABEL[id],
      code: id,
      raw: row.raw,
      tierLabel: row.tierLabel,
      stage: row.stage,
      stageBandLabel: plus243StageBandLabel(stageBand),
      platformLevel: platformLevelForLetter(row.letter),
      role,
      figureScale: figureScaleFor(row.stage, role),
      luminance: luminanceFor(role, neg),
      xBias: xBiasFor(id, role),
      zRank: zRankFor(role, row.stage),
      props: propsFor(id, role, neg),
      poseLine: poseLineFor(id, role, report),
      scoreLine: `${row.raw} (${row.tierLabel})`,
    };
  });

  const { narrative, counselBridge } = buildNarrative(report, leadIds, softEdgeIds);
  const sceneKey = sceneKeyFrom(report, rows, leadIds, softEdgeIds);

  return {
    sceneKey,
    patternCode: report.patternCode,
    patternAscii: report.pattern243Plus.codeAscii,
    title: HEART_CREW_SECTION_TITLE,
    subtitle: `${HEART_CREW_SECTION_SUBTITLE} · ${report.patternCode}형`,
    narrative,
    counselBridge,
    leadIds,
    softEdgeIds,
    members,
    posterTextureSrc: '/ego-ok/heart-crew/reference-five-crew-poster.jpg',
  };
}