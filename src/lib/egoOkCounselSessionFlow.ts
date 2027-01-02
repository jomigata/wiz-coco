import {
  buildCounselFlowPairCoordinationContent,
  buildCounselorAdultCoordinationPrompts,
  buildCounselorPairAndAdultGuidance,
  buildSelfHelpTherapyScalePlan,
  type SelfHelpTherapyScalePlan,
} from '@/lib/egogramManualNineStage';
import { formatCurrentStageLeadInWithScaleId, rawScoreToPlus243Tier } from '@/lib/egogram243Plus';
import { buildEgogramPolarityOverviewSummary } from '@/lib/egoOkEgogramPolarity';
import {
  buildInnerMindAnalysisRows,
  buildInnerMindCounselFlowTopic,
  buildInnerMindPairs,
  type InnerMindAnalysisRow,
  type InnerMindGapBand,
} from '@/lib/egoOkInnerMind';
import {
  buildLifePositionAnalysisBundle,
  LIFE_POSITION_GAP_BAND_LABEL,
} from '@/lib/egoOkLifePositionAnalysis';
import {
  type EgoOkReport,
  type EgoScaleId,
  type EgoOkScaleScore,
  type LifePositionKind,
} from '@/lib/egoOkScoring';
import {
  buildEgoScaleCounselFlowStatusPrompt,
  buildEgoScaleCounselFlowTraitPrompt,
  buildEgogramLinkageCounselItems,
  buildEgogramLinkageCounselRecommendedOrder,
  EGO_SCALE_PATTERN_ORDER,
  type EgoScalePeerStage,
} from '@/lib/egoOkScaleTraitNarrative';
import { stagesFromEgogram } from '@/lib/egogramManualNineStage';
import type { EgoOkReportTabId } from '@/components/tests/egoOk/egoOkReportTabNav';
import { EGO_OK_SCALE_ANALYSIS_TAB } from '@/components/tests/egoOk/egoOkReportTabNav';

export type CounselSessionFlowUrgency = 'high' | 'medium' | 'routine';

export type CounselSessionFlowStep = {
  order: number;
  urgency: CounselSessionFlowUrgency;
  title: string;
  topic: string;
  prompts: string[];
  relatedTabId?: EgoOkReportTabId;
  relatedScaleId?: EgoScaleId;
  /** 12번 embed — CP↔NP·FC↔AC 상세에서 A(어른) 조율 줄 숨김 */
  selfHelpOmitAdultPairLine?: boolean;
  /** 쌍 조율 블록 — 상세 보기에 면담 예시·과제 가이드(요약과 분리) */
  pairCoordinationSessionGuide?: {
    topic: string;
    sessionIntro: string;
    sections: { title: string; lines: string[] }[];
    closing: string;
  };
  /** 맨 마지막 — 넣지 않은 해석 카드 묶음 */
  omittedInterpretations?: CounselSessionOmittedBlock[];
};

export type CounselSessionOmittedBlock = {
  /** 예: 타당도 해석, CP 자아 해석 */
  title: string;
  /** 검사 결과 수치·판정 */
  resultLine: string;
  /** 현재 상태를 짧게 풀어 쓴 해석 */
  stateLine: string;
  /** 유지·가벼운 개선·순서에서 뺀 이유가 은은히 드러나는 마무리 */
  closingLine: string;
  /** 상세 보기 — 해당 번호 탭 본문 */
  relatedTabId?: EgoOkReportTabId;
  relatedScaleId?: EgoScaleId;
};

export type EgoOkCounselSessionFlow = {
  lead: string;
  steps: CounselSessionFlowStep[];
  /** 상담 순서에 넣지 않은 해석 — 하단 요약 */
  omitted: CounselSessionOmittedBlock[];
};

const LIFE_KIND_POSITIVE: Record<LifePositionKind, string> = {
  자타긍정: '나와 타인을 함께 괜찮게 보는 태도로, 관계·자기 신뢰를 유지·강화하기 좋습니다.',
  자타부정: '극단적 자기·타인 해석이 부담일 수 있어, 작은 긍정 경험을 짧게 확인하는 대화가 도움이 됩니다.',
  자타평평형: '극단 없이 상황에 맞게 태도를 조절하는 편으로, 균형을 유지하는 대화가 적합합니다.',
  타인긍정: '타인을 비교적 긍정적으로 보는 경향이 있어, 관계 자원을 살리는 대화가 유리합니다.',
  타인부정: '타인을 경계하기 쉬워 보여도, 마음 편한 사람 한 명부터 짚는 것부터 시작할 수 있습니다.',
  자기긍정: '자기를 괜찮게 보는 힘이 있어, 자기 신뢰를 이어 가는 대화가 잘 맞습니다.',
  자기부정: '자기를 낮추는 경향이 있어도, 이미 잘하고 있는 일 한 가지를 짧게 인정할 여지가 있습니다.',
};

const ALL_EGO_SCALES: EgoScaleId[] = ['CP', 'NP', 'A', 'FC', 'AC'];

/** 상담 순서 요약 줄 — 「…?」 인용 안의 물음표에서 끊지 않음 */
function briefClause(text: string, max = 96): string {
  const t = text.trim().replace(/\s+/g, ' ');
  if (t.length <= max) return t;

  const cut = t.search(/[.。]/);
  if (cut > 8 && cut < max) return t.slice(0, cut + 1);

  let slice = t.slice(0, max - 1);
  const openGuillemets =
    (slice.match(/「/g) ?? []).length - (slice.match(/」/g) ?? []).length;
  if (openGuillemets > 0) slice += '」';
  return `${slice}…`;
}

function planSeverity(plan: SelfHelpTherapyScalePlan): number {
  if (plan.inRecommended) return 0;
  if (plan.stage >= 7) return 20 + plan.stage;
  if (plan.stage <= 3) return 12 + (4 - plan.stage);
  return 4;
}

/** 권장구간(4~6단계) 밖 — 상담 순서에 넣을 이고 자아 */
function planNeedsCounselFocus(plan: SelfHelpTherapyScalePlan): boolean {
  return !plan.inRecommended;
}

function peerStagesFor(selfId: EgoScaleId, egogram: readonly EgoOkScaleScore[]): EgoScalePeerStage[] {
  const byId = Object.fromEntries(egogram.map((s) => [s.id, s])) as Record<EgoScaleId, EgoOkScaleScore>;
  return EGO_SCALE_PATTERN_ORDER.filter((id) => id !== selfId).map((id) => ({
    id,
    stage: rawScoreToPlus243Tier(byId[id]!.raw).stage,
  }));
}

function egoScaleCounselFlowStep(
  plan: SelfHelpTherapyScalePlan,
  egogram: readonly EgoOkScaleScore[],
  extraPrompts: string[] = [],
  counselFocusScaleIds?: ReadonlySet<EgoScaleId>,
): Omit<CounselSessionFlowStep, 'order'> {
  const linkage = linkagePrompt(plan.scaleId, plan.stage, egogram, counselFocusScaleIds);
  const stages = stagesFromEgogram(egogram);
  const statusPrompt = buildEgoScaleCounselFlowStatusPrompt(plan.scaleId, egogram, stages);
  const traitPrompt = buildEgoScaleCounselFlowTraitPrompt(plan.scaleId, plan.stage, statusPrompt);
  const statusLine = statusPrompt ? `상태: ${statusPrompt}` : briefClause(plan.summary, 100);
  const counselTaskLine = plan.counselorTasks[0]
    ? briefClause(plan.counselorTasks[0], 100)
    : null;
  const prompts = [
    statusLine,
    traitPrompt,
    counselTaskLine,
    plan.clientTasks[0] ? `과제: ${briefClause(plan.clientTasks[0], 88)}` : null,
    ...extraPrompts.map((p) => {
      const trimmed = p.trim();
      return trimmed.length <= 100 ? trimmed : briefClause(trimmed, 100);
    }),
    linkage,
  ].filter((p): p is string => Boolean(p));

  const tier = rawScoreToPlus243Tier(egogram.find((s) => s.id === plan.scaleId)!.raw);

  return {
    urgency: planSeverity(plan) >= 20 ? 'high' : planSeverity(plan) > 0 ? 'medium' : 'routine',
    title: `${plan.scaleId} 자아`,
    topic: formatCurrentStageLeadInWithScaleId(plan.scaleId, tier),
    prompts: prompts.slice(0, 3),
    relatedTabId: EGO_OK_SCALE_ANALYSIS_TAB[plan.scaleId],
    relatedScaleId: plan.scaleId,
  };
}

function linkagePrompt(
  selfId: EgoScaleId,
  stage: SelfHelpTherapyScalePlan['stage'],
  egogram: readonly EgoOkScaleScore[],
  counselFocusScaleIds?: ReadonlySet<EgoScaleId>,
): string | null {
  const peers = peerStagesFor(selfId, egogram);
  const items = buildEgogramLinkageCounselItems(selfId, stage, peers);
  const order = buildEgogramLinkageCounselRecommendedOrder(items);
  const topPeer = order[0]?.peerId;
  if (!topPeer) return null;
  const item = items.find((i) => i.peerId === topPeer);
  if (!item) return null;
  if (
    item.shortTitle.includes('이중 부족') &&
    counselFocusScaleIds?.has(selfId) &&
    counselFocusScaleIds.has(topPeer)
  ) {
    return null;
  }
  return briefClause(`연계 ${topPeer}: ${item.shortTitle} — ${item.counsel}`, 140);
}

function pushStep(
  out: Omit<CounselSessionFlowStep, 'order'>[],
  step: Omit<CounselSessionFlowStep, 'order'>,
) {
  out.push(step);
}

/** `타당도 — …` 형태 제목 → 짧은 타이틀 + 보조 문구를 결과 줄(topic)에 병합 */
function mergeCounselFlowTitleAndResult(
  titleWithOptionalSuffix: string,
  resultLine: string,
): { title: string; topic: string } {
  const dash = titleWithOptionalSuffix.indexOf(' — ');
  if (dash < 0) {
    return { title: titleWithOptionalSuffix, topic: resultLine.trim() };
  }
  const title = titleWithOptionalSuffix.slice(0, dash).trim();
  const suffix = titleWithOptionalSuffix.slice(dash + 3).trim();
  const rest = resultLine.trim();
  if (!suffix) return { title, topic: rest };
  if (!rest) return { title, topic: suffix };
  return { title, topic: `${suffix} — ${rest}` };
}

function counselFlowStep(
  step: Omit<CounselSessionFlowStep, 'order'> & { title: string; topic: string },
): Omit<CounselSessionFlowStep, 'order'> {
  const { title, topic } = mergeCounselFlowTitleAndResult(step.title, step.topic);
  return { ...step, title, topic };
}

/** 상담 순서에 「CP 자아」 형태로 올라간 척도만 — 속마음 등의 relatedScaleId는 제외 */
function egoScaleIdsInCounselOrder(steps: CounselSessionFlowStep[]): Set<EgoScaleId> {
  const ids = new Set<EgoScaleId>();
  for (const s of steps) {
    if (!s.relatedScaleId) continue;
    if (s.title === `${s.relatedScaleId} 자아`) ids.add(s.relatedScaleId);
  }
  return ids;
}

function stripScaleGuidanceHead(scaleId: EgoScaleId, line: string): string {
  const prefix = `${scaleId} ·`;
  return line.startsWith(prefix) ? line.slice(prefix.length).trim() : line.trim();
}

function omittedEgoScaleBlock(plan: SelfHelpTherapyScalePlan): CounselSessionOmittedBlock {
  const tier = rawScoreToPlus243Tier(plan.raw);
  const resultLine = `${formatCurrentStageLeadInWithScaleId(plan.scaleId, tier)} · 합계 ${plan.raw}점.`;
  const stateLine = briefClause(plan.summary, 140);
  const maintain = plan.guidanceLines[0]
    ? briefClause(stripScaleGuidanceHead(plan.scaleId, plan.guidanceLines[0]), 120)
    : '지금 단계를 유지하는 편이 안정적입니다.';
  const closingLine = plan.inRecommended
    ? `권장구간에 있어 이번 면담 순서에서는 별도 블록으로 두지 않았습니다. ${maintain} 급히 손볼 만큼 벗어나 있지 않으니, 무리 없이 유지하거나 한 단계만 가볍게 다듬어도 충분합니다.`
    : `${maintain} 다만 지금 수준은 면담 순서에서 더 다루는 쪽으로 잡혀 있어, 여기서는 급한 조치가 필요하다고 보지 않습니다.`;
  return {
    title: `${plan.scaleId} 자아 해석`,
    resultLine,
    stateLine,
    closingLine,
    relatedTabId: EGO_OK_SCALE_ANALYSIS_TAB[plan.scaleId],
    relatedScaleId: plan.scaleId,
  };
}

function buildCounselFlowOmittedBlocks(
  report: EgoOkReport,
  steps: CounselSessionFlowStep[],
  plans: SelfHelpTherapyScalePlan[],
): CounselSessionOmittedBlock[] {
  const out: CounselSessionOmittedBlock[] = [];
  const hasValidity = steps.some((s) => s.relatedTabId === 'validity');
  const hasOkLife = steps.some((s) => s.relatedTabId === 'ok-life');
  const hasInner = steps.some((s) => s.relatedTabId === 'inner');
  const egoStepsInOrder = egoScaleIdsInCounselOrder(steps);

  const validity = report.validity;
  if (validity && !hasValidity) {
    out.push({
      title: '타당도 해석',
      resultLine: `종합 판정: ${validity.overallTitle}.`,
      stateLine: briefClause(validity.overallSummary, 140),
      closingLine:
        '응답 신뢰에 큰 문제가 없어 면담 순서 맨 앞에 두지 않았습니다. 아래 성격·오케이 결과를 그대로 참고하시면 되고, 특별히 재검사를 권할 정도는 아닙니다.',
      relatedTabId: 'validity',
    });
  }

  if (!hasOkLife) {
    const kind = report.lifePosition.kind;
    const lpBundle = buildLifePositionAnalysisBundle(report);
    const uLabel = LIFE_POSITION_GAP_BAND_LABEL[lpBundle.uAxis?.band ?? 'aligned'];
    const iLabel = LIFE_POSITION_GAP_BAND_LABEL[lpBundle.iAxis?.band ?? 'aligned'];
    out.push({
      title: '인생태도 해석',
      resultLine: `판정 ${report.lifePosition.judgmentBracket ?? kind} · 자기·타인 축은 ${uLabel}, ${iLabel} 쪽에 가깝습니다.`,
      stateLine:
        LIFE_KIND_POSITIVE[kind] ??
        briefClause(lpBundle.block.summary || report.lifePosition.summary, 140),
      closingLine:
        '자기·타인 축이 급하게 기울지 않아 이번 순서 앞단에 넣지 않았습니다. 지금 태도를 무리 없이 유지하고, 관계에서 잘 통하는 방식을 이어 가면 됩니다.',
      relatedTabId: 'ok-life',
    });
  }

  if (!hasInner) {
    const innerRows = buildInnerMindAnalysisRows(
      buildInnerMindPairs(report.egogram, report.okgram),
    );
    const peak = innerRows.length
      ? [...innerRows].sort((a, b) => b.gapPct - a.gapPct)[0]!
      : null;
    out.push({
      title: '속마음 해석',
      resultLine: peak
        ? `겉(이고)↔속(오케이) 비교 — ${peak.egoShort} 축 차이 ${peak.gapPct}% (${peak.bandLabel}).`
        : '겉과 속 에너지 차이가 전반적으로 작습니다.',
      stateLine: peak ? briefClause(peak.summary, 140) : '일관된 모습으로 해석·대화하기 쉽습니다.',
      closingLine:
        '겉·속 간극이 면담을 앞당길 정도는 아니어서 순서에 넣지 않았습니다. 평소처럼 대화해도 되며, 역할 피로나 찜찜함이 느껴질 때만 한 번 짚어 보면 충분합니다.',
      relatedTabId: 'inner',
      relatedScaleId: peak?.egoId,
    });
  }

  if (!steps.some((s) => s.relatedTabId === 'polarity')) {
    const polarityLine = buildEgogramPolarityOverviewSummary(report.egogram);
    const withinRecommended =
      polarityLine.includes('40% 이하') || polarityLine.includes('권장');
    out.push({
      title: '부정성 해석',
      resultLine: withinRecommended
        ? '5자아 부정 진술 동의는 권장 기준(각 40% 이하) 안에 있습니다.'
        : briefClause(polarityLine.split('.')[0] ?? polarityLine, 100),
      stateLine: withinRecommended
        ? briefClause(polarityLine, 140)
        : briefClause(
            '부정 반응이 있는 축은 있으나, 긍정·강점 해석과 함께 보면 균형 잡힌 대화가 가능합니다.',
            120,
          ),
      closingLine: withinRecommended
        ? '부정성이 높게 튀지 않아 별도 면담 블록으로 올리지 않았습니다. 각 자아의 강점을 유지하는 쪽으로 보면 되고, 크게 염려할 만한 수준은 아닙니다.'
        : '부정 비율만으로 면담 순서를 앞당기지는 않았습니다. 아래 부정성 탭에서 해당 자아를 함께 보며, 한 번에 다루기보다 한 축씩 가볍게 조절하면 됩니다.',
      relatedTabId: 'polarity',
    });
  }

  const planById = Object.fromEntries(plans.map((p) => [p.scaleId, p])) as Record<
    EgoScaleId,
    SelfHelpTherapyScalePlan
  >;
  for (const id of ALL_EGO_SCALES) {
    if (egoStepsInOrder.has(id)) continue;
    const plan = planById[id];
    if (!plan) continue;
    out.push(omittedEgoScaleBlock(plan));
  }

  return out;
}

function innerMindRowForStep(
  row: InnerMindAnalysisRow,
  topic: string,
): Omit<CounselSessionFlowStep, 'order'> {
  return counselFlowStep({
    urgency: row.band === 'urgent' ? 'high' : 'medium',
    title: '속마음 — 겉·속 불일치',
    topic,
    prompts: [
      briefClause(row.counselPoints[0] ?? row.summary, 100),
      briefClause(row.counselPoints[1] ?? row.caution, 100),
    ].filter(Boolean),
    relatedTabId: 'inner',
    relatedScaleId: row.egoId,
  });
}

type RankedCounselFlowStep = {
  step: Omit<CounselSessionFlowStep, 'order'>;
  priority: number;
  /** 동점 시 큰 값이 더 위 */
  secondary: number;
};

const COUNSEL_FLOW_LEAD =
  '이 순서는 이 내담자 결과만으로 정했습니다. 위일수록 먼저 다룹니다: (1) 타당도·해석 신뢰 (2) 속마음 급한 축 (3) 권장구간 밖 이고 자아—낮음·높음이 클수록 우선. 뒤쪽은 CP↔NP·FC↔AC 조율 → 인생태도이고, 맨 마지막에 넣지 않은 해석(종합)을 둡니다. 한 블록씩 확인한 뒤 넘어갑니다.';

const PAIR_COORDINATION_STEP_TITLE = 'CP↔NP · FC↔AC 조율';

/** 상담 순서 블록 우선순위 — 클수록 먼저 면담 */
function validityStepPriority(overall: NonNullable<EgoOkReport['validity']>['overall']): number | null {
  if (overall === 'invalid') return 100_000;
  if (overall === 'caution') return 90_000;
  return null;
}

function innerMindStepPriority(band: InnerMindGapBand, gapPct: number): number | null {
  if (band === 'aligned') return null;
  if (band === 'urgent') return 79_000 + gapPct;
  if (band === 'notice') return 59_000 + gapPct;
  return 47_000 + gapPct;
}

function egoScaleStepPriority(plan: SelfHelpTherapyScalePlan): number | null {
  if (!planNeedsCounselFocus(plan)) return null;
  const sev = planSeverity(plan);
  let base = 52_000;
  if (plan.stage <= 2) base = 77_000;
  else if (plan.stage >= 8) base = 75_000;
  else if (plan.stage === 3 || plan.stage === 7) base = 67_000;
  return base + sev * 12;
}

function egoScaleStepSecondary(plan: SelfHelpTherapyScalePlan): number {
  return planSeverity(plan) * 100 + (ALL_EGO_SCALES.length - ALL_EGO_SCALES.indexOf(plan.scaleId));
}

function pairCoordinationStepPriority(egogram: readonly EgoOkScaleScore[]): number {
  const byId = Object.fromEntries(egogram.map((s) => [s.id, s])) as Record<EgoScaleId, EgoOkScaleScore>;
  const cp = byId.CP;
  const np = byId.NP;
  const fc = byId.FC;
  const ac = byId.AC;
  if (!cp || !np || !fc || !ac) return 44_000;

  const cpNpGap = Math.abs(cp.raw - np.raw);
  const fcAcGap = Math.abs(fc.raw - ac.raw);
  const maxGap = Math.max(cpNpGap, fcAcGap);
  const cpSt = rawScoreToPlus243Tier(cp.raw).stage;
  const npSt = rawScoreToPlus243Tier(np.raw).stage;
  const fcSt = rawScoreToPlus243Tier(fc.raw).stage;
  const acSt = rawScoreToPlus243Tier(ac.raw).stage;

  let bonus = maxGap * 40;
  if (cpSt <= 3 && npSt <= 3) bonus += 900;
  if (fcSt <= 3 && acSt <= 3) bonus += 900;
  if (cpNpGap >= 6 || fcAcGap >= 6) bonus += 400;
  return 44_000 + bonus;
}

function buildOmittedInterpretationsCounselStep(
  blocks: CounselSessionOmittedBlock[],
): Omit<CounselSessionFlowStep, 'order'> {
  return {
    urgency: 'routine',
    title: '이번 순서에 넣지 않은 해석',
    topic: `${blocks.length}개 영역`,
    prompts: [],
    omittedInterpretations: blocks,
  };
}

function buildLifePositionClosingCounselStep(
  lpBundle: ReturnType<typeof buildLifePositionAnalysisBundle>,
  kind: LifePositionKind,
  uBand: string,
  iBand: string,
): Omit<CounselSessionFlowStep, 'order'> {
  const pts = lpBundle.block.counselPoints.filter((p) => p.trim().length > 0);
  const urgent = kind === '자타부정' || uBand === 'urgent' || iBand === 'urgent';
  return counselFlowStep({
    urgency: urgent ? 'high' : uBand === 'notice' || iBand === 'notice' ? 'medium' : 'routine',
    title: '인생태도',
    topic: `${lpBundle.block.judgmentBracket ?? kind} · ${kind}`,
    prompts:
      pts.length > 0
        ? pts
        : [briefClause(lpBundle.block.summary, 160), '기울어진 축(자기→타인 순)부터 짧게 확인합니다.'],
    relatedTabId: 'ok-life',
  });
}

function sortRankedCounselSteps(ranked: RankedCounselFlowStep[]): Omit<CounselSessionFlowStep, 'order'>[] {
  return [...ranked]
    .sort((a, b) => b.priority - a.priority || b.secondary - a.secondary)
    .map((r) => r.step);
}

/** 자율치료 탭 — 상담 진행 순서와 동일 기준(권장 밖·단계 극단 우선) */
export function sortSelfHelpTherapyPlansByCounselPriority(
  plans: readonly SelfHelpTherapyScalePlan[],
): SelfHelpTherapyScalePlan[] {
  return [...plans].sort((a, b) => {
    const pa = egoScaleStepPriority(a) ?? 0;
    const pb = egoScaleStepPriority(b) ?? 0;
    if (pb !== pa) return pb - pa;
    return egoScaleStepSecondary(b) - egoScaleStepSecondary(a);
  });
}

/** 자율치료·대책(12번)과 이고 탭 자료를 바탕으로 면담 진행 순서(급한 주제 → 대화 포인트) */
export function buildEgoOkCounselSessionFlow(report: EgoOkReport): EgoOkCounselSessionFlow {
  const ranked: RankedCounselFlowStep[] = [];
  const egogram = report.egogram;
  const plans = egogram.map((scale) => buildSelfHelpTherapyScalePlan(scale, egogram));

  const validity = report.validity;
  if (validity) {
    const p = validityStepPriority(validity.overall);
    if (p != null) {
      const step =
        validity.overall === 'invalid'
          ? counselFlowStep({
              urgency: 'high',
              title: '타당도 — 재검사·면담 우선',
              topic: validity.overallTitle,
              prompts: [
                briefClause(validity.overallSummary, 100),
                '집중·성실도·일관성 중 무효 지표를 짧게 짚고, 재검사·컨디션 점검을 권합니다.',
              ],
              relatedTabId: 'validity',
            })
          : counselFlowStep({
              urgency: 'medium',
              title: '타당도 — 주의 구간 확인',
              topic: validity.overallTitle,
              prompts: [
                briefClause(validity.overallSummary, 100),
                '종합 해석 전에 응답 시 상황(태도·속도 등)을 확인하도록 안내합니다.',
              ],
              relatedTabId: 'validity',
            });
      ranked.push({ step, priority: p, secondary: 0 });
    }
  }

  const lpBundle = buildLifePositionAnalysisBundle(report);
  const uBand = lpBundle.uAxis?.band ?? 'aligned';
  const iBand = lpBundle.iAxis?.band ?? 'aligned';
  const kind = report.lifePosition.kind;

  const innerRows = buildInnerMindAnalysisRows(buildInnerMindPairs(egogram, report.okgram));
  const anchor = innerRows.length > 0 ? [...innerRows].sort((a, b) => b.gapPct - a.gapPct)[0]! : null;
  if (anchor) {
    const innerP = innerMindStepPriority(anchor.band, anchor.gapPct);
    if (innerP != null) {
      const topic = buildInnerMindCounselFlowTopic(innerRows);
      ranked.push({
        step: innerMindRowForStep(anchor, topic),
        priority: innerP,
        secondary: anchor.gapPct,
      });
    }
  }

  const planById = Object.fromEntries(plans.map((p) => [p.scaleId, p])) as Record<
    EgoScaleId,
    SelfHelpTherapyScalePlan
  >;

  const counselFocusScaleIds = new Set<EgoScaleId>(
    ALL_EGO_SCALES.filter((id) => {
      const plan = planById[id];
      return plan && planNeedsCounselFocus(plan);
    }),
  );

  const adultExtra = buildCounselorAdultCoordinationPrompts(egogram);
  const adultTail = adultExtra[1] ?? adultExtra[0];
  for (const id of ALL_EGO_SCALES) {
    const plan = planById[id];
    if (!plan) continue;
    const egoP = egoScaleStepPriority(plan);
    if (egoP == null) continue;
    const extra = plan.scaleId === 'A' && adultTail ? [adultTail] : [];
    ranked.push({
      step: egoScaleCounselFlowStep(plan, egogram, extra, counselFocusScaleIds),
      priority: egoP,
      secondary: egoScaleStepSecondary(plan),
    });
  }

  const pairContent = buildCounselFlowPairCoordinationContent(egogram);
  const pairSummaryLines = buildCounselorPairAndAdultGuidance(egogram)
    .filter((line) => line.startsWith('CP↔NP') || line.startsWith('FC↔AC'))
    .map((line) => line.replace(/^(CP↔NP|FC↔AC):\s*/, '').trim());

  if (pairContent && pairSummaryLines.length > 0) {
    ranked.push({
      step: {
        urgency: 'routine',
        title: PAIR_COORDINATION_STEP_TITLE,
        topic: pairContent.topic,
        prompts: pairSummaryLines,
        relatedTabId: 'self-help',
        selfHelpOmitAdultPairLine: true,
        pairCoordinationSessionGuide: {
          topic: '면담 진행 · 예시 대화 · 수준·과제',
          sessionIntro: pairContent.sessionIntro,
          sections: pairContent.sections,
          closing: pairContent.closing,
        },
      },
      priority: pairCoordinationStepPriority(egogram),
      secondary: 0,
    });
  }

  const middle = sortRankedCounselSteps(ranked);
  const pairStep = middle.find((s) => s.title === PAIR_COORDINATION_STEP_TITLE);
  const coreMiddle = middle.filter((s) => s.title !== PAIR_COORDINATION_STEP_TITLE);
  const steps: Omit<CounselSessionFlowStep, 'order'>[] = [...coreMiddle];

  const lifeStep = buildLifePositionClosingCounselStep(lpBundle, kind, uBand, iBand);
  const stepsForOmitted = [...coreMiddle, ...(pairStep ? [pairStep] : []), lifeStep].map((s, i) => ({
    ...s,
    order: i + 1,
  }));
  const omittedBlocks = buildCounselFlowOmittedBlocks(report, stepsForOmitted, plans);

  if (pairStep) {
    pushStep(steps, pairStep);
  }
  pushStep(steps, lifeStep);
  if (omittedBlocks.length > 0) {
    pushStep(steps, buildOmittedInterpretationsCounselStep(omittedBlocks));
  }

  const numbered = steps.map((s, i) => ({ ...s, order: i + 1 }));

  return {
    lead: COUNSEL_FLOW_LEAD,
    steps: numbered,
    omitted: [],
  };
}