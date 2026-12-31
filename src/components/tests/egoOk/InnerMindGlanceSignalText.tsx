'use client';

import type { ReactNode } from 'react';
import { Plus243KeyText } from '@/components/tests/egoOk/Plus243Display';
import { EGO_OK_REPORT_ACCENT_SPAN_CLASS } from '@/components/tests/egoOk/egoOkReportAccentRender';
import { egoOkInnerMindGlanceSignalEgoColor } from '@/components/tests/egoOk/egoOkReportTextAccent';
import { normalizeReportProse } from '@/lib/egoOkReportProseFormat';

const EGO_SHORT = 'CP|NP|FC|AC';

function egoSpan(id: string, key: string): ReactNode {
  const color = egoOkInnerMindGlanceSignalEgoColor(id);
  return (
    <span key={key} className={EGO_OK_REPORT_ACCENT_SPAN_CLASS} style={color ? { color } : undefined}>
      {id}
    </span>
  );
}

function renderGlanceSignalTagPart(tagPart: string): ReactNode[] {
  const shared = tagPart.match(new RegExp(`^((?:${EGO_SHORT})(?:·(?:${EGO_SHORT}))*)\\((타인|자기)\\)$`));
  if (shared) {
    const ids = shared[1]!.split('·');
    const nodes: ReactNode[] = [];
    ids.forEach((id, index) => {
      if (index > 0) nodes.push('·');
      nodes.push(egoSpan(id, `ego-${id}-${index}`));
    });
    nodes.push(`(${shared[2]})`);
    return nodes;
  }

  const pieces = tagPart.split('·');
  const nodes: ReactNode[] = [];
  pieces.forEach((piece, index) => {
    if (index > 0) nodes.push('·');
    const m = piece.match(new RegExp(`^(${EGO_SHORT})\\((타인|자기)\\)$`));
    if (m) {
      nodes.push(egoSpan(m[1]!, `ego-${m[1]}-${index}`));
      nodes.push(`(${m[2]})`);
      return;
    }
    const bare = piece.match(new RegExp(`^(${EGO_SHORT})$`));
    if (bare) {
      nodes.push(egoSpan(bare[1]!, `ego-bare-${index}`));
      return;
    }
    nodes.push(piece);
  });
  return nodes;
}

function renderGlanceSignalClause(clause: string): ReactNode {
  const trimmed = clause.trim();
  const dash = trimmed.indexOf('—');
  if (dash < 0) {
    return <Plus243KeyText text={trimmed} />;
  }
  const tagPart = trimmed.slice(0, dash);
  const body = trimmed.slice(dash + 1).trim();
  return (
    <>
      {renderGlanceSignalTagPart(tagPart)}
      <span className="text-slate-400/90">—</span>
      <Plus243KeyText text={body} />
    </>
  );
}

/** 한눈 요약 주의 신호 — CP·AC / NP·FC 페어 색, 절 `—`·` · ` 구분 */
export function InnerMindGlanceSignalText({ text }: { text: string }) {
  const prose = normalizeReportProse(text).replace(/\n+/g, ' ');
  const clauses = prose.split(/\s·\s/);
  return (
    <>
      {clauses.map((clause, index) => (
        <span key={`${clause.slice(0, 24)}-${index}`}>
          {index > 0 ? <span className="text-slate-400/90"> · </span> : null}
          {renderGlanceSignalClause(clause)}
        </span>
      ))}
    </>
  );
}

export function InnerMindGlanceSignalReadableLines({
  lines,
  compact = false,
  className = '',
}: {
  lines: string[];
  compact?: boolean;
  className?: string;
}) {
  const body = compact
    ? 'text-sm leading-[1.45] text-slate-100 [word-break:keep-all]'
    : 'text-sm leading-[1.5] text-slate-100 [word-break:keep-all]';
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
              <InnerMindGlanceSignalText text={normalized} />
            </span>
          </li>
        );
      })}
    </ul>
  );
}