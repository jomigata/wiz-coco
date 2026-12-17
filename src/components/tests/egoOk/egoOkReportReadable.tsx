'use client';

import type { ReactNode } from 'react';
import { Plus243KeyText } from '@/components/tests/egoOk/Plus243Display';

/** 본문 줄간 — compact도 snug 대신 최소 1.55 */
export const EGO_OK_REPORT_READABLE_LEADING = 'leading-[1.65]';
export const EGO_OK_REPORT_READABLE_LEADING_COMPACT = 'leading-[1.55]';

/** 상담 리포트 탭(1~10) 본문 — 밝은 흰 계열·한글 줄바꿈 */
export const EGO_OK_REPORT_READABLE_BODY = `text-sm ${EGO_OK_REPORT_READABLE_LEADING} text-slate-100 [word-break:keep-all]`;

export const EGO_OK_REPORT_READABLE_BODY_COMPACT = `text-sm ${EGO_OK_REPORT_READABLE_LEADING_COMPACT} text-slate-100 [word-break:keep-all]`;

const SECTION_LABEL: Record<'strengths' | 'caution' | 'remedy' | 'summary', string> = {
  strengths: 'text-emerald-200/95',
  caution: 'text-amber-200/95',
  remedy: 'text-indigo-200/95',
  summary: 'text-emerald-200/95',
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
/** 탭 1~10 설명 본문 — 문장 단위 강조 규칙 적용 */
export function EgoOkReportAccentBody({
  text,
  onLight = false,
}: {
  text: string;
  onLight?: boolean;
}) {
  return <Plus243KeyText text={text} onLight={onLight} />;
}

export function EgoOkReportReadableLines({
  lines,
  compact = false,
}: {
  lines: string[];
  compact?: boolean;
}) {
  const body = compact ? EGO_OK_REPORT_READABLE_BODY_COMPACT : EGO_OK_REPORT_READABLE_BODY;
  const gap = compact ? 'space-y-2.5' : 'space-y-3';
  return (
    <ul className={`mt-2 ${gap} ${body}`}>
      {lines.map((line) => (
        <li key={line.slice(0, 36)} className="flex gap-2.5">
          <span
            aria-hidden
            className={`h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400/80 ${compact ? 'mt-[0.55rem]' : 'mt-[0.65rem]'}`}
          />
          <span className="min-w-0 flex-1">
            <Plus243KeyText text={line} />
          </span>
        </li>
      ))}
    </ul>
  );
}