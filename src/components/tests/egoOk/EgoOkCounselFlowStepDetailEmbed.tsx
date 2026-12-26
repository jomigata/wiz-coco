'use client';

import type { ReactNode } from 'react';
import type { EgoOkReport, EgoScaleId, OkScaleId } from '@/lib/egoOkScoring';
import EgoOkValiditySection from '@/components/tests/egoOk/EgoOkValiditySection';
import EgoOkLifePositionPanel from '@/components/tests/egoOk/EgoOkLifePositionPanel';
import EgoOkInnerMindPanel from '@/components/tests/egoOk/EgoOkInnerMindPanel';
import { EgoOkCounselFlowPairSessionGuide } from '@/components/tests/egoOk/EgoOkCounselFlowPairSessionGuide';
import { EgoOkSelfHelpTherapyPanel } from '@/components/tests/egoOk/EgoOkSelfHelpTherapyPanel';
import EgoOkEgogramPolarityPanel from '@/components/tests/egoOk/EgoOkEgogramPolarityPanel';
import type { CounselSessionFlowStep } from '@/lib/egoOkCounselSessionFlow';
import {
  EGO_OK_SCALE_ANALYSIS_TAB,
  egoOkScaleAnalysisTitle,
  type EgoOkReportTabId,
} from '@/components/tests/egoOk/egoOkReportTabNav';
import type { InnerMindPair } from '@/lib/egoOkInnerMind';

export type EgoOkCounselFlowEmbedContext = {
  answers?: Record<string, number>;
  innerMindPairs: InnerMindPair[];
  okBarFills: Record<OkScaleId, string>;
  chartGender?: string;
  scaleDetailById: Partial<Record<EgoScaleId, ReactNode>>;
};

type Props = EgoOkCounselFlowEmbedContext & {
  report: EgoOkReport;
  tabId: EgoOkReportTabId;
  scaleId?: EgoScaleId;
  selfHelpOmitAdultPairLine?: boolean;
  pairCoordinationSessionGuide?: CounselSessionFlowStep['pairCoordinationSessionGuide'];
};

/** 상담 진행 순서 — 각 단계 아래에 펼치는 탭 본문(타당도·인생태도 등과 동일) */
export function EgoOkCounselFlowStepDetailEmbed({
  report,
  tabId,
  scaleId,
  selfHelpOmitAdultPairLine = false,
  pairCoordinationSessionGuide,
  answers,
  innerMindPairs,
  okBarFills,
  scaleDetailById,
}: Props) {
  const scalePanel = scaleId ? scaleDetailById[scaleId] : null;
  const isScaleTab = scaleId != null && tabId === EGO_OK_SCALE_ANALYSIS_TAB[scaleId];

  return (
    <>
      {tabId === 'validity' ? (
        report.validity ? (
          <EgoOkValiditySection validity={report.validity} embedded answers={answers} />
        ) : (
          <p className="text-sm text-slate-400">타당도 프로파일 없음</p>
        )
      ) : null}

      {tabId === 'ok-life' ? (
        <EgoOkLifePositionPanel report={report} okBarFills={okBarFills} compactTab />
      ) : null}

      {tabId === 'inner' ? (
        <EgoOkInnerMindPanel
          pairs={innerMindPairs}
          compactTab
          defaultOpenEgoId={scaleId ?? null}
          embedMode
        />
      ) : null}

      {tabId === 'polarity' ? (
        <EgoOkEgogramPolarityPanel egogram={report.egogram} report={report} compactTab />
      ) : null}

      {isScaleTab && scalePanel ? scalePanel : null}

      {tabId === 'self-help' && pairCoordinationSessionGuide ? (
        <EgoOkCounselFlowPairSessionGuide
          topic={pairCoordinationSessionGuide.topic}
          sessionIntro={pairCoordinationSessionGuide.sessionIntro}
          sections={pairCoordinationSessionGuide.sections}
          closing={pairCoordinationSessionGuide.closing}
        />
      ) : null}

      {tabId === 'self-help' && !pairCoordinationSessionGuide ? (
        <EgoOkSelfHelpTherapyPanel
          egogram={report.egogram}
          embedMode
          focusScaleId={scaleId ?? null}
          omitAdultPairLine={selfHelpOmitAdultPairLine}
        />
      ) : null}
    </>
  );
}

const SCALE_TAB_IDS = new Set<string>(Object.values(EGO_OK_SCALE_ANALYSIS_TAB));

export function counselFlowDetailViewLabel(
  tabId: EgoOkReportTabId | undefined,
  scaleId?: EgoScaleId,
): string | null {
  if (!tabId) return null;
  if (scaleId && SCALE_TAB_IDS.has(tabId)) return `${scaleId} 상세 보기`;
  if (scaleId && tabId === 'inner') return `${scaleId} 상세 보기`;
  return '상세 보기';
}

/** 상세 보기 헤더 — 가로 프레임 안 짧은 화면 제목 (타당도 · CP 자아 · 속마음 등) */
export function counselFlowDetailContentLabel(
  tabId: EgoOkReportTabId | undefined,
  scaleId?: EgoScaleId,
): string {
  if (!tabId) return '본문';
  if (scaleId && tabId === EGO_OK_SCALE_ANALYSIS_TAB[scaleId]) {
    return egoOkScaleAnalysisTitle(scaleId);
  }
  if (tabId === 'inner') return '속마음';
  if (tabId === 'self-help') {
    return scaleId ? `${scaleId} 자율치료` : '자율치료 및 대책';
  }
  if (tabId === 'validity') return '타당도';
  if (tabId === 'ok-life') return '인생태도';
  if (tabId === 'polarity') return '부정성';
  if (tabId === 'plus243') return '종합 해석';
  if (tabId === 'ktaa') return '종합 결과 그래프';
  return '본문';
}