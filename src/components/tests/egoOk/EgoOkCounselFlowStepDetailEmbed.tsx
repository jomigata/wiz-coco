'use client';

import type { ReactNode } from 'react';
import type { CounselSessionFlowEmbedScope } from '@/lib/egoOkCounselSessionFlow';
import type { EgoOkReport, EgoScaleId, OkScaleId } from '@/lib/egoOkScoring';
import EgoOkValiditySection from '@/components/tests/egoOk/EgoOkValiditySection';
import EgoOkLifePositionPanel from '@/components/tests/egoOk/EgoOkLifePositionPanel';
import EgoOkInnerMindPanel from '@/components/tests/egoOk/EgoOkInnerMindPanel';
import { EgoOkSelfHelpTherapyPanel } from '@/components/tests/egoOk/EgoOkSelfHelpTherapyPanel';
import {
  EGO_OK_SCALE_ANALYSIS_TAB,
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
  embedScope?: CounselSessionFlowEmbedScope;
};

/** 상담 진행 순서 — 각 단계 아래에 펼치는 탭 본문(타당도·인생태도 등과 동일) */
export function EgoOkCounselFlowStepDetailEmbed({
  report,
  tabId,
  scaleId,
  answers,
  innerMindPairs,
  okBarFills,
  scaleDetailById,
  embedScope,
}: Props) {
  const scalePanel = scaleId ? scaleDetailById[scaleId] : null;
  const isScaleTab = scaleId != null && tabId === EGO_OK_SCALE_ANALYSIS_TAB[scaleId];

  return (
    <div className="mx-auto w-full max-w-[753px] rounded-lg border border-white/10 bg-black/20 p-3 sm:p-4">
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

      {isScaleTab && scalePanel ? scalePanel : null}

      {tabId === 'self-help' ? (
        <EgoOkSelfHelpTherapyPanel
          egogram={report.egogram}
          mode={
            embedScope === 'pair-guidance'
              ? 'pair-guidance'
              : embedScope === 'priority-plan'
                ? 'priority-plan'
                : 'full'
          }
          priorityScaleId={embedScope === 'priority-plan' ? scaleId : undefined}
        />
      ) : null}
    </div>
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