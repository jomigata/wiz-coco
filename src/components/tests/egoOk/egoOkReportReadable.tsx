'use client';

import type { ReactNode } from 'react';
import { Plus243KeyText } from '@/components/tests/egoOk/Plus243Display';
import { LifePositionProseText } from '@/components/tests/egoOk/egoOkLifePositionProse';
import {
  normalizeReportProse,
  parseReportProseStructure,
} from '@/lib/egoOkReportProseFormat';

/** 본문 줄간 — compact도 snug 대신 최소 1.55 */
export const EGO_OK_REPORT_READABLE_LEADING = 'leading-[1.65]';
export const EGO_OK_REPORT_READABLE_LEADING_COMPACT = 'leading-[1.55]';

/** 행동 지침·불릿 목록 — 본문보다 살짝 촘촘 */
export const EGO_OK_REPORT_BULLET_LEADING = 'leading-[1.5]';
export const EGO_OK_REPORT_BULLET_LEADING_COMPACT = 'leading-[1.45]';

/** 상담 리포트 탭(1~10) 본문 — 밝은 흰 계열·한글 줄바꿈 */
export const EGO_OK_REPORT_READABLE_BODY = `text-sm ${EGO_OK_REPORT_READABLE_LEADING} text-slate-100 [word-break:keep-all]`;

export const EGO_OK_REPORT_READABLE_BODY_COMPACT = `text-sm ${EGO_OK_REPORT_READABLE_LEADING_COMPACT} text-slate-100 [word-break:keep-all]`;

const EGO_OK_REPORT_BULLET_BODY = `text-sm ${EGO_OK_REPORT_BULLET_LEADING} text-slate-100 [word-break:keep-all]`;
const EGO_OK_REPORT_BULLET_BODY_COMPACT = `text-sm ${EGO_OK_REPORT_BULLET_LEADING_COMPACT} text-slate-100 [word-break:keep-all]`;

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

/** 진단 문단 + 행동 불릿 분리 렌더 */
export function EgoOkReportFormattedProse({
  text,
  onLight = false,
  compact = false,
  className = '',
}: {
  text: string;
  onLight?: boolean;
  compact?: boolean;
  className?: string;
}) {
  const { diagnosis, bullets } = parseReportProseStructure(text);
  const body = compact ? EGO_OK_REPORT_READABLE_BODY_COMPACT : EGO_OK_REPORT_READABLE_BODY;
  const gap = compact ? 'space-y-1.5' : 'space-y-2';

  if (!bullets.length) {
    const flat = diagnosis || normalizeReportProse(text);
    return (
      <span className={className}>
        <Plus243KeyText text={flat} onLight={onLight} />
      </span>
    );
  }

  return (
    <div className={`${gap} ${className}`}>
      {diagnosis ? (
        <p className={`${body} m-0`}>
          <Plus243KeyText text={diagnosis} onLight={onLight} />
        </p>
      ) : null}
      <EgoOkReportReadableLines
        lines={bullets}
        compact={compact}
        className="mt-0"
      />
    </div>
  );
}

/** 탭 1~10 설명 본문 — 가독성 정규화 + 문장 단위 강조 */
export function EgoOkReportAccentBody({
  text,
  onLight = false,
  compact = false,
}: {
  text: string;
  onLight?: boolean;
  compact?: boolean;
}) {
  return <EgoOkReportFormattedProse text={text} onLight={onLight} compact={compact} />;
}

export function EgoOkReportReadableLines({
  lines,
  compact = false,
  className = '',
  accent = 'default',
}: {
  lines: string[];
  compact?: boolean;
  className?: string;
  /** 인생태도 — 자기·타인 극 파랑/빨강 */
  accent?: 'default' | 'lifePosition';
}) {
  const body = compact ? EGO_OK_REPORT_BULLET_BODY_COMPACT : EGO_OK_REPORT_BULLET_BODY;
  const gap = compact ? 'space-y-1.5' : 'space-y-2';
  const listMt = className.includes('mt-0') ? '' : compact ? 'mt-1.5' : 'mt-2';
  return (
    <ul className={`${listMt} ${gap} ${body} ${className}`.trim()}>
      {lines.map((line) => {
        const normalized = normalizeReportProse(line);
        return (
          <li key={normalized.slice(0, 48)} className="flex gap-2">
            <span
              aria-hidden
              className={`h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400/80 ${compact ? 'mt-[0.5rem]' : 'mt-[0.58rem]'}`}
            />
            <span className="min-w-0 flex-1">
              {accent === 'lifePosition' ? (
                <LifePositionProseText text={normalized} />
              ) : (
                <Plus243KeyText text={normalized} />
              )}
            </span>
          </li>
        );
      })}
    </ul>
  );
}