'use client';

import type { ReactNode } from 'react';
import { InnerMindGlanceSignalReadableLines } from '@/components/tests/egoOk/InnerMindGlanceSignalText';
import { PolarityGlanceSignalReadableLines } from '@/components/tests/egoOk/PolarityGlanceSignalText';
import {
  EGO_OK_REPORT_READABLE_BODY,
  EGO_OK_REPORT_READABLE_BODY_COMPACT,
  EgoOkReportInsightSectionLabel,
  EgoOkReportReadableLines,
} from '@/components/tests/egoOk/egoOkReportReadable';
import { ScaleGraphSideCard } from '@/components/tests/egoOk/EgoOkReportScaleBreakdownSection';
import { Plus243KeyText } from '@/components/tests/egoOk/Plus243Display';
import type { InnerMindAtAGlanceSection } from '@/lib/egoOkInnerMind';
import type { PolarityAtAGlanceSection } from '@/lib/egoOkPolarityAtAGlance';

export type EgoOkReportAtAGlanceSection = InnerMindAtAGlanceSection | PolarityAtAGlanceSection;

export function EgoOkReportAtAGlanceBlock({
  sections,
  compact,
  signalsMode = 'innerMind',
  titleTrailing,
}: {
  sections: EgoOkReportAtAGlanceSection[];
  compact?: boolean;
  signalsMode?: 'innerMind' | 'polarity';
  /** 한눈 요약 제목 행 우측 (인쇄 등) */
  titleTrailing?: ReactNode;
}) {
  const bodyLead = compact ? EGO_OK_REPORT_READABLE_BODY_COMPACT : EGO_OK_REPORT_READABLE_BODY;
  const innerShell = compact
    ? 'rounded-lg border border-white/15 bg-slate-950/45 space-y-3 px-2.5 py-2.5'
    : 'rounded-lg border border-white/15 bg-slate-950/45 space-y-3.5 px-3 py-3';
  const proseStack = compact ? 'mt-1.5 space-y-1.5' : 'mt-1.5 space-y-2';

  return (
    <ScaleGraphSideCard
      compact={compact}
      title="한눈 요약"
      titleClassName="text-sky-300"
      titleTrailing={titleTrailing}
    >
      <div className={innerShell}>
        {sections.map((section, index) => (
          <div key={section.key} className={index > 0 ? 'border-t border-white/10 pt-2.5' : ''}>
            <EgoOkReportInsightSectionLabel
              tone={
                section.key === 'signals' ? 'caution' : section.key === 'counsel' ? 'remedy' : 'summary'
              }
            >
              {section.label}
            </EgoOkReportInsightSectionLabel>
            {section.key === 'overview' ? (
              <div className={`${proseStack} ${bodyLead}`}>
                {section.lines.map((line) => (
                  <p key={line.slice(0, 48)} className="m-0">
                    <Plus243KeyText text={line} />
                  </p>
                ))}
              </div>
            ) : section.key === 'signals' ? (
              signalsMode === 'polarity' ? (
                <PolarityGlanceSignalReadableLines
                  lines={section.lines}
                  compact={compact}
                  className="mt-0"
                />
              ) : (
                <InnerMindGlanceSignalReadableLines
                  lines={section.lines}
                  compact={compact}
                  className="mt-0"
                />
              )
            ) : (
              <EgoOkReportReadableLines lines={section.lines} compact={compact} className="mt-0" />
            )}
          </div>
        ))}
      </div>
    </ScaleGraphSideCard>
  );
}