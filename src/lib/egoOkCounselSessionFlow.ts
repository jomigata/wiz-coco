import {
  buildCounselorPairAndAdultGuidance,
  buildSelfHelpTherapyScalePlan,
  type SelfHelpTherapyScalePlan,
} from '@/lib/egogramManualNineStage';
import {
  buildInnerMindAnalysisRows,
  buildInnerMindPairs,
  INNER_MIND_GAP_PCT_NOTICE_MIN,
  type InnerMindAnalysisRow,
} from '@/lib/egoOkInnerMind';
import { buildLifePositionAnalysisBundle } from '@/lib/egoOkLifePositionAnalysis';
import {
  type EgoOkReport,
  type EgoScaleId,
  type EgoOkScaleScore,
  type LifePositionKind,
} from '@/lib/egoOkScoring';
import {
  buildEgogramLinkageCounselItems,
  buildEgogramLinkageCounselRecommendedOrder,
  EGO_SCALE_PATTERN_ORDER,
  type EgoScalePeerStage,
} from '@/lib/egoOkScaleTraitNarrative';
import type { EgoOkReportTabId } from '@/components/tests/egoOk/egoOkReportTabNav';
import { EGO_OK_SCALE_ANALYSIS_TAB } from '@/components/tests/egoOk/egoOkReportTabNav';
import { formatCurrentStageLeadInForScale, rawScoreToPlus243Tier } from '@/lib/egogram243Plus';

export type CounselSessionFlowUrgency = 'high' | 'medium' | 'routine';

export type CounselSessionFlowEmbedScope = 'pair-guidance' | 'priority-plan' | 'full';

export type CounselSessionFlowStep = {
  order: number;
  urgency: CounselSessionFlowUrgency;
  title: string;
  topic: string;
  prompts: string[];
  relatedTabId?: EgoOkReportTabId;
  relatedScaleId?: EgoScaleId;
  embedScope?: CounselSessionFlowEmbedScope;
  /** 해석 강조용 */
  topicKind?: 'validity' | 'life' | 'scale' | 'default';
};

export type CounselFlowSupplementBlock = {
  title: string;
  resultBrief: string;
  positiveMessage: string;
};

export type EgoOkCounselSessionFlow = {
  lead: string;
  steps: CounselSessionFlowStep[];
  supplements: CounselFlowSupplementBlock[];
};

function briefClause(text: string, max = 96): string {
  const t = text.trim().replace(/\s+/g, ' ');
  const cut = t.search(/[.!?。]/);
  if (cut > 8 && cut < max) return t.slice(0, cut + 1);
  if (t.length <= max) return t;
  return `${t.slice(0, max - 1)}…`;
}

function planSeverity(plan: SelfHelpTherapyScalePlan): number {
  if (plan.inRecommended) return 0;
  if (plan.stage >= 7) return 20 + plan.stage;
  if (plan.stage <= 3) return 12 + (4 - plan.stage);
  return 4;
}

function peerStagesFor(selfId: EgoScaleId, egogram: readonly EgoOkScaleScore[]): EgoScalePeerStage[] {
  const byId = Object.fromEntries(egogram.map((s) => [s.id, s])) as Record<EgoScaleId, EgoOkScaleScore>;
  return EGO_SCALE_PATTERN_ORDER.filter((id) => id !== selfId).map((id) => ({
    id,
    stage: rawScoreToPlus243Tier(byId[id]!.raw).stage,
  }));
}

function linkagePrompt(selfId: EgoScaleId, stage: SelfHelpTherapyScalePlan['stage'], egogram: readonly EgoOkScaleScore[]): string | null {
  const peers = peerStagesFor(selfId, egogram);
  const items = buildEgogramLinkageCounselItems(selfId, stage, peers);
  const order = buildEgogramLinkageCounselRecommendedOrder(items);
  const topPeer = order[0]?.peerId;
  if (!topPeer) return null;
  const item = items.find((i) => i.peerId === topPeer);
  if (!item) return null;
  return briefClause(`연계 ${topPeer}: ${item.shortTitle} — ${item.counsel}`, 110);
}

function pushStep(
  out: Omit<CounselSessionFlowStep, 'order'>[],
  step: Omit<CounselSessionFlowStep, 'order'>,
) {
  out.push(step);
}

function lifePositionNeedsEarly(kind: LifePositionKind, uBand: string, iBand: string): boolean {
  if (kind === '자타부정') return true;
  return uBand === 'urgent' || iBand === 'urgent' || uBand === 'notice' || iBand === 'notice';
}

function innerMindRowForStep(row: InnerMindAnalysisRow): Omit<CounselSessionFlowStep, 'order'> {
  return {
    urgency: row.band === 'urgent' ? 'high' : 'medium',
    title: '속마음 — 겉·속 불일치',
    topic: `${row.egoShort}·${row.okShort} (${row.bandLabel}, 차이 ${row.gapPct}%)`,
    prompts: [
      briefClause(row.counselPoints[0] ?? row.summary, 100),
      briefClause(row.counselPoints[1] ?? row.caution, 100),
    ].filter(Boolean),
    relatedTabId: 'inner',
    relatedScaleId: row.egoId,
  };
}

/** 자율치료·대책(12번)과 이고 탭 자료를 바탕으로 면담 진행 순서(급한 주제 → 대화 포인트) */
export function buildEgoOkCounselSessionFlow(report: EgoOkReport): EgoOkCounselSessionFlow {
  const steps: Omit<CounselSessionFlowStep, 'order'>[] = [];
  const egogram = report.egogram;
  const plans = egogram.map((scale) => buildSelfHelpTherapyScalePlan(scale, egogram));
  const priorityPlan = plans.find((p) => !p.inRecommended) ?? plans[0]!;

  const validity = report.validity;
  if (validity?.overall === 'invalid') {
    pushStep(steps, {
      urgency: 'high',
      title: '타당도 — 재검사·면담 우선',
      topic: validity.overallTitle,
      prompts: [
        briefClause(validity.overallSummary, 100),
        '집중·성실도·일관성 중 무효 지표를 짧게 짚고, 재검사·컨디션 점검을 권합니다.',
      ],
      relatedTabId: 'validity',
      topicKind: 'validity',
    });
  } else if (validity?.overall === 'caution') {
    pushStep(steps, {
      urgency: 'medium',
      title: '타당도 — 주의 구간 확인',
      topic: validity.overallTitle,
      prompts: [
        briefClause(validity.overallSummary, 100),
        '종합 해석 전에 응답 시 상황(태도·속도·집중 등)을 함께 확인합니다.',
      ],
      relatedTabId: 'validity',
      topicKind: 'validity',
    });
  }

  const lpBundle = buildLifePositionAnalysisBundle(report);
  const uBand = lpBundle.uAxis?.band ?? 'aligned';
  const iBand = lpBundle.iAxis?.band ?? 'aligned';
  const kind = report.lifePosition.kind;
  if (lifePositionNeedsEarly(kind, uBand, iBand)) {
    const pts = lpBundle.block.counselPoints;
    pushStep(steps, {
      urgency: kind === '자타부정' || uBand === 'urgent' || iBand === 'urgent' ? 'high' : 'medium',
      title: '인생태도 — 자기·타인 축',
      topic: `${lpBundle.block.judgmentBracket ?? kind} · ${kind}`,
      prompts: (pts.length > 0
        ? pts
        : [
            briefClause(lpBundle.block.summary, 100),
            '기울어진 축(자기→타인 순)부터 짧게 확인합니다.',
          ]
      ).map((p) => briefClause(p, 140)),
      relatedTabId: 'ok-life',
      topicKind: 'life',
    });
  }

  const innerRows = buildInnerMindAnalysisRows(buildInnerMindPairs(egogram, report.okgram));
  const topInner = [...innerRows]
    .filter((r) => r.gapPct >= INNER_MIND_GAP_PCT_NOTICE_MIN)
    .sort((a, b) => b.gapPct - a.gapPct)[0];
  if (topInner) {
    pushStep(steps, innerMindRowForStep(topInner));
  }

  const rankedPlans = [...plans].sort((a, b) => planSeverity(b) - planSeverity(a));
  const focusPlans = rankedPlans.filter((p) => planSeverity(p) > 0).slice(0, 3);
  const scaleSteps = focusPlans.length > 0 ? focusPlans : [priorityPlan];

  for (const plan of scaleSteps) {
    const linkage = linkagePrompt(plan.scaleId, plan.stage, egogram);
    const prompts = [
      plan.counselorTasks[0] ? briefClause(plan.counselorTasks[0], 100) : briefClause(plan.summary, 100),
      plan.clientTasks[0] ? `과제: ${briefClause(plan.clientTasks[0], 88)}` : null,
      linkage,
    ].filter((p): p is string => Boolean(p));

    const tier = rawScoreToPlus243Tier(plan.raw);
    pushStep(steps, {
      urgency: planSeverity(plan) >= 20 ? 'high' : planSeverity(plan) > 0 ? 'medium' : 'routine',
      title: `${plan.scaleId} 자아`,
      topic: formatCurrentStageLeadInForScale(plan.scaleId, tier),
      prompts: prompts.slice(0, 3),
      relatedTabId: EGO_OK_SCALE_ANALYSIS_TAB[plan.scaleId],
      relatedScaleId: plan.scaleId,
      topicKind: 'scale',
    });
  }

  const pairLines = buildCounselorPairAndAdultGuidance(egogram);
  if (pairLines.length > 0) {
    pushStep(steps, {
      urgency: 'routine',
      title: 'CP↔NP · FC↔AC · A(어른) 조율',
      topic: 'CP↔NP · FC↔AC · A(어른) 조율 요약',
      prompts: pairLines.slice(0, 3).map((line) => briefClause(line, 110)),
      relatedTabId: 'self-help',
      embedScope: 'pair-guidance',
    });
  }

  pushStep(steps, {
    urgency: 'routine',
    title: '마무리 — 자율 실천 1가지',
    topic: `${priorityPlan.scaleId} 우선 · 인접 단계만`,
    prompts: [
      priorityPlan.clientTasks[0]
        ? `내담자와 「${briefClause(priorityPlan.clientTasks[0], 72)}」 중 하나만 골라 다음 면담까지 실천합니다.`
        : '자율치료 탭에서 척도별 과제 1개만 정하고, 어른(A)으로 목표·장애를 한 줄 적게 합니다.',
      '한 번에 한 에너지·한 단계만 바꾼다고 합의합니다.',
    ],
    relatedTabId: 'self-help',
    relatedScaleId: priorityPlan.scaleId,
    embedScope: 'priority-plan',
  });

  const numbered = steps.map((s, i) => ({ ...s, order: i + 1 }));
  const supplements = buildCounselFlowSupplements(report, numbered);

  return {
    lead:
      '12번 자율치료·대책과 각 탭 해석을 바탕으로, 이번 면담에서 다룰 순서입니다. 위에서부터 짧게 확인하고, 한 주제씩 넘어갑니다.',
    steps: numbered,
    supplements,
  };
}

function buildCounselFlowSupplements(
  report: EgoOkReport,
  steps: CounselSessionFlowStep[],
): CounselFlowSupplementBlock[] {
  const coveredTabs = new Set(
    steps.map((s) => s.relatedTabId).filter((id): id is EgoOkReportTabId => id != null),
  );
  const coveredScales = new Set(
    steps.map((s) => s.relatedScaleId).filter((id): id is EgoScaleId => id != null),
  );
  const out: CounselFlowSupplementBlock[] = [];

  if (!coveredTabs.has('ktaa')) {
    out.push({
      title: '그래프 (KTAA)',
      resultBrief: '종합 이고·오케이 프로파일을 한 화면에서 봅니다.',
      positiveMessage:
        '그림으로 강점이 보이면 내담자가 「나도 이런 면이 있구나」 하고 자신감을 회복하기 쉽습니다.',
    });
  }

  if (!coveredTabs.has('plus243')) {
    out.push({
      title: '243+ 패턴',
      resultBrief: report.pattern243.basicPattern,
      positiveMessage:
        '패턴 이름보다 지금 잘 버티고 있는 장면부터 짚어 주면, 변화 요청이 부담이 되지 않습니다.',
    });
  }

  if (!coveredTabs.has('polarity')) {
    out.push({
      title: '부정성 분석',
      resultBrief: '자아별 긍정·부정 비율과 주의 신호를 참고합니다.',
      positiveMessage:
        '부정 에너지도 자기 보호 신호일 수 있음을 나누고, 조절 가능한 한 단계만 함께 정합니다.',
    });
  }

  for (const id of EGO_SCALE_PATTERN_ORDER) {
    if (coveredScales.has(id)) continue;
    const scale = report.egogram.find((s) => s.id === id);
    if (!scale) continue;
    const tier = rawScoreToPlus243Tier(scale.raw);
    out.push({
      title: `${id} 자아`,
      resultBrief: formatCurrentStageLeadInForScale(id, tier),
      positiveMessage: `${id}에서 이미 도움이 된 행동·말 한 가지를 찾아 인정해 주세요.`,
    });
  }

  return out;
}