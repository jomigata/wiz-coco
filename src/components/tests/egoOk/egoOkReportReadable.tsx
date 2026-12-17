'use client';

import type { ReactNode } from 'react';

/** 상담 리포트 탭(1~10) 본문 — 밝은 흰 계열·한글 줄바꿈 */
export const EGO_OK_REPORT_READABLE_BODY =
  'text-sm leading-relaxed text-slate-100 [word-break:keep-all]';

export const EGO_OK_REPORT_READABLE_BODY_COMPACT =
  'text-sm leading-snug text-slate-100 [word-break:keep-all]';

const SECTION_LABEL: Record<'strengths' | 'caution' | 'remedy' | 'summary', string> = {
  strengths: 'text-emerald-200',
  caution: 'text-amber-200',
  remedy: 'text-indigo-200',
  summary: 'text-emerald-200',
};

export function EgoOkReportInsightSectionLabel({
  tone,
  children,
}: {
  tone: keyof typeof SECTION_LABEL;
  children: ReactNode;
}) {
  return (
    <p className={`text-xs font-semibold tracking-wide ${SECTION_LABEL[tone]}`}>{children}</p>
  );
}

/** list-inside 불릿 대신 — 긴 설명 줄바꿈 정렬 */
export function EgoOkReportReadableLines({
  lines,
  compact = false,
}: {
  lines: string[];
  compact?: boolean;
}) {
  const body = compact ? EGO_OK_REPORT_READABLE_BODY_COMPACT : EGO_OK_REPORT_READABLE_BODY;
  return (
    <ul className={`mt-1.5 space-y-2 ${body}`}>
      {lines.map((line) => (
        <li key={line.slice(0, 36)} className="flex gap-2.5">
          <span
            aria-hidden
            className={`h-1.5 w-1.5 shrink-0 rounded-full bg-slate-300/85 ${compact ? 'mt-[0.45rem]' : 'mt-2'}`}
          />
          <span className="min-w-0 flex-1">{line}</span>
        </li>
      ))}
    </ul>
  );
}