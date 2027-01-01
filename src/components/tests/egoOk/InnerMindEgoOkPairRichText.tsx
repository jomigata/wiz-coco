'use client';

import type { ReactNode } from 'react';
import { EGO_OK_REPORT_ACCENT_SPAN_CLASS } from '@/components/tests/egoOk/egoOkReportAccentRender';
import { egoOkInnerMindGlanceSignalEgoColor } from '@/components/tests/egoOk/egoOkReportTextAccent';

/** `겉 AC↔속 I−` / `겉 AC와 속 I−` — 속마음 자율치료 문안 공통 */
export const INNER_MIND_EGO_OK_PAIR_IN_TEXT =
  /겉 (CP|NP|FC|AC)(↔|와)속 ([^\s「」(),.]+)/g;

const INNER_MIND_GAP_PCT_IN_TEXT = /\(([+-−]?\d+%)\)/g;

function pairSegment(
  ego: string,
  connector: string,
  ok: string,
  key: string,
  emphasize: boolean,
): ReactNode {
  const egoColor = egoOkInnerMindGlanceSignalEgoColor(ego);
  const pairWeight = emphasize ? 'font-semibold text-[15px] sm:text-base' : 'font-semibold';
  return (
    <span key={key} className={`[word-break:keep-all] ${pairWeight}`}>
      <span className="font-normal text-slate-400/95">겉 </span>
      <span
        className={EGO_OK_REPORT_ACCENT_SPAN_CLASS}
        style={egoColor ? { color: egoColor } : undefined}
      >
        {ego}
      </span>
      <span className="mx-0.5 text-slate-500/90">{connector}</span>
      <span className="font-normal text-slate-400/95">속 </span>
      <span className={`${EGO_OK_REPORT_ACCENT_SPAN_CLASS} text-fuchsia-200/95`}>{ok}</span>
    </span>
  );
}

function segmentTextWithPairs(text: string, keyPrefix: string, emphasizePair: boolean): ReactNode[] {
  const nodes: ReactNode[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  const matcher = new RegExp(INNER_MIND_EGO_OK_PAIR_IN_TEXT.source, 'g');
  while ((match = matcher.exec(text)) !== null) {
    const index = match.index;
    if (index > last) {
      nodes.push(
        ...segmentGapPctMuted(text.slice(last, index), `${keyPrefix}-pre-${last}`),
      );
    }
    nodes.push(
      pairSegment(match[1]!, match[2]!, match[3]!, `${keyPrefix}-pair-${index}`, emphasizePair),
    );
    last = index + match[0].length;
  }
  if (last < text.length) {
    nodes.push(...segmentGapPctMuted(text.slice(last), `${keyPrefix}-tail`));
  }
  if (nodes.length === 0) {
    return segmentGapPctMuted(text, keyPrefix);
  }
  return nodes;
}

function segmentGapPctMuted(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  const matcher = new RegExp(INNER_MIND_GAP_PCT_IN_TEXT.source, 'g');
  while ((match = matcher.exec(text)) !== null) {
    const index = match.index;
    if (index > last) {
      nodes.push(<span key={`${keyPrefix}-t-${last}`}>{text.slice(last, index)}</span>);
    }
    nodes.push(
      <span key={`${keyPrefix}-pct-${index}`} className="text-slate-500/80 font-normal tabular-nums">
        ({match[1]})
      </span>,
    );
    last = index + match[0].length;
  }
  if (last < text.length) {
    nodes.push(<span key={`${keyPrefix}-end`}>{text.slice(last)}</span>);
  }
  if (nodes.length === 0) {
    return [<span key={keyPrefix}>{text}</span>];
  }
  return nodes;
}

/** 본문·불릿 — 겉↔속 쌍 강조, (±N%)는 회색 */
export function InnerMindEgoOkPairRichText({
  text,
  emphasizePair = false,
  className = '',
}: {
  text: string;
  emphasizePair?: boolean;
  className?: string;
}) {
  return (
    <span className={`[word-break:keep-all] ${className}`.trim()}>
      {segmentTextWithPairs(text, 'im', emphasizePair)}
    </span>
  );
}

/** 카드 소제목 — 이번 주 실천 주제 한 줄 */
export function InnerMindSelfHelpTopicTitle({ title }: { title: string }) {
  const hasSuffix = /\s맞추기\s*$/.test(title);
  const core = hasSuffix ? title.replace(/\s+맞추기\s*$/, '') : title;
  return (
    <span className="block leading-snug">
      <InnerMindEgoOkPairRichText text={core} emphasizePair />
      {hasSuffix ? <span className="ml-1.5 font-medium text-slate-50">맞추기</span> : null}
    </span>
  );
}