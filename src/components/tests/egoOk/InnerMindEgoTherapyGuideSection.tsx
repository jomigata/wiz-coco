'use client';

import type { ReactNode } from 'react';
import { buildInnerMindEgoTherapyGuide } from '@/lib/egoOkInnerMindEgoTherapyGuide';
import type { InnerMindAnalysisRow } from '@/lib/egoOkInnerMind';
import {
  EGO_OK_REPORT_BULLET_BODY,
  EGO_OK_REPORT_BULLET_BODY_COMPACT,
  EgoOkReportInsightSectionLabel,
  EgoOkReportReadableLines,
} from '@/components/tests/egoOk/egoOkReportReadable';
import { Plus243KeyText } from '@/components/tests/egoOk/Plus243Display';

function InnerMindTherapySubCard({
  label,
  tone,
  children,
}: {
  label: string;
  tone: 'amber' | 'teal';
  children: ReactNode;
}) {
  const shell =
    tone === 'amber'
      ? 'border-l-amber-400/70 bg-gradient-to-br from-amber-950/25 to-slate-900/50 ring-1 ring-inset ring-amber-400/15'
      : 'border-l-teal-400/70 bg-teal-950/20 ring-1 ring-inset ring-teal-400/12';
  const labelClass = tone === 'amber' ? 'text-amber-200/90' : 'text-teal-300/85';
  return (
    <div
      className={`rounded-lg border border-white/[0.08] border-l-[3px] px-3 py-2.5 shadow-sm shadow-black/20 ${shell}`}
    >
      <p className={`text-xs font-semibold uppercase tracking-wide ${labelClass}`}>{label}</p>
      <div className="mt-2">{children}</div>
    </div>
  );
}

export function InnerMindEgoTherapyGuideSection({
  row,
  compact,
}: {
  row: InnerMindAnalysisRow;
  compact?: boolean;
}) {
  const guide = buildInnerMindEgoTherapyGuide(row);
  const bulletBody = compact ? EGO_OK_REPORT_BULLET_BODY_COMPACT : EGO_OK_REPORT_BULLET_BODY;

  return (
    <div className="space-y-3">
      <EgoOkReportInsightSectionLabel tone="remedy">상담사가 할 일 · 내담자 자율치료</EgoOkReportInsightSectionLabel>
      <InnerMindTherapySubCard label="상담사가 할 일" tone="amber">
        <ul className={`space-y-2 ${bulletBody}`}>
          {guide.counselorTasks.map((line) => (
            <li
              key={line.slice(0, 48)}
              className="flex gap-2 before:mt-2 before:h-1.5 before:w-1.5 before:shrink-0 before:rounded-full before:bg-amber-400/90 before:content-['']"
            >
              <span className="min-w-0 flex-1">
                <Plus243KeyText text={line} />
              </span>
            </li>
          ))}
        </ul>
      </InnerMindTherapySubCard>
      <InnerMindTherapySubCard label="내담자 자율치료" tone="teal">
        <p className={`mb-2 ${compact ? 'text-sm leading-[1.45]' : 'text-sm leading-[1.5]'} text-slate-100`}>
          <Plus243KeyText text={guide.clientSelfHelpLead} />
        </p>
        <EgoOkReportReadableLines lines={guide.clientSelfHelpSteps} compact={compact} className="mt-0" />
      </InnerMindTherapySubCard>
    </div>
  );
}