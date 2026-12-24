'use client';

import type { ReactNode } from 'react';
import { Plus243KeyText } from '@/components/tests/egoOk/Plus243Display';
import {
  EGO_OK_REPORT_READABLE_BODY,
  EGO_OK_REPORT_READABLE_BODY_COMPACT,
} from '@/components/tests/egoOk/egoOkReportReadable';
import { normalizeReportProse } from '@/lib/egoOkReportProseFormat';

const POLE_COMPOUND_RE = /(자기|타인)\s?(긍정|부정)/g;

/** 인생태도 설명 — `긍정` 밝은 파랑 · `부정` 밝은 빨강 */
const SUFFIX_POSITIVE = 'font-semibold text-sky-400';
const SUFFIX_NEGATIVE = 'font-semibold text-red-400';
const SUFFIX_POSITIVE_ON_LIGHT = 'font-semibold text-blue-500';
const SUFFIX_NEGATIVE_ON_LIGHT = 'font-semibold text-red-500';

export function LifePositionPoleCompoundLabel({
  axis,
  positive,
  onLight = false,
}: {
  axis: 'self' | 'other';
  positive: boolean;
  onLight?: boolean;
}) {
  const prefix = axis === 'self' ? '자기' : '타인';
  const suffix = positive ? '긍정' : '부정';
  const suffixClass = positive
    ? onLight
      ? SUFFIX_POSITIVE_ON_LIGHT
      : SUFFIX_POSITIVE
    : onLight
      ? SUFFIX_NEGATIVE_ON_LIGHT
      : SUFFIX_NEGATIVE;
  return (
    <span className="whitespace-nowrap">
      <span>{prefix}</span>
      <span className={suffixClass}>{suffix}</span>
    </span>
  );
}

export function lifePositionAxisPositiveFromPolePlus(polePlus: string, positive: boolean): {
  axis: 'self' | 'other';
  positive: boolean;
} {
  return {
    axis: polePlus.includes('자기') ? 'self' : 'other',
    positive,
  };
}

/** 판정 괄호 — 「자기긍정·타인부정」 */
export function LifePositionJudgmentBracketRich({
  uGap,
  iGap,
  onLight = false,
}: {
  uGap: number;
  iGap: number;
  onLight?: boolean;
}) {
  const selfPositive = iGap >= 0;
  const otherPositive = uGap >= 0;
  return (
    <span className="whitespace-normal">
      「
      <LifePositionPoleCompoundLabel axis="self" positive={selfPositive} onLight={onLight} />
      <span aria-hidden>·</span>
      <LifePositionPoleCompoundLabel axis="other" positive={otherPositive} onLight={onLight} />
      」
    </span>
  );
}

function renderPoleSuffixFragment(
  axis: string,
  pole: string,
  key: string,
  onLight: boolean,
): ReactNode {
  const positive = pole === '긍정';
  return (
    <span key={key} className="whitespace-nowrap">
      <span>{axis}</span>
      <span className={positive ? (onLight ? SUFFIX_POSITIVE_ON_LIGHT : SUFFIX_POSITIVE) : onLight ? SUFFIX_NEGATIVE_ON_LIGHT : SUFFIX_NEGATIVE}>
        {pole}
      </span>
    </span>
  );
}

/** 인생태도 본문 — 자기긍정·타인부정 등 극 접미만 색 강조, 나머지는 Plus243KeyText */
export function LifePositionExplanationText({
  text,
  onLight = false,
}: {
  text: string;
  onLight?: boolean;
}) {
  const nodes: ReactNode[] = [];
  let last = 0;
  const matcher = new RegExp(POLE_COMPOUND_RE.source, 'g');
  let match: RegExpExecArray | null;
  while ((match = matcher.exec(text)) !== null) {
    const index = match.index;
    if (index > last) {
      nodes.push(
        <Plus243KeyText key={`pre-${last}`} text={text.slice(last, index)} onLight={onLight} />,
      );
    }
    nodes.push(renderPoleSuffixFragment(match[1]!, match[2]!, `pole-${index}`, onLight));
    last = index + match[0].length;
  }
  if (!nodes.length) {
    return <Plus243KeyText text={text} onLight={onLight} />;
  }
  if (last < text.length) {
    nodes.push(<Plus243KeyText key={`tail-${last}`} text={text.slice(last)} onLight={onLight} />);
  }
  return <>{nodes}</>;
}

/** 인생태도 분석 블록 불릿 — 극 접미 색 규칙 적용 */
export function LifePositionReadableLines({
  lines,
  compact = false,
  className = '',
}: {
  lines: string[];
  compact?: boolean;
  className?: string;
}) {
  const body = compact ? EGO_OK_REPORT_READABLE_BODY_COMPACT : EGO_OK_REPORT_READABLE_BODY;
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
              <LifePositionExplanationText text={normalized} />
            </span>
          </li>
        );
      })}
    </ul>
  );
}