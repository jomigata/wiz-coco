'use client';

import type { CSSProperties, ReactNode } from 'react';
import { Plus243KeyText } from '@/components/tests/egoOk/Plus243Display';
import {
  LIFE_POSITION_POLE_LABEL_NEGATIVE,
  LIFE_POSITION_POLE_LABEL_POSITIVE,
} from '@/lib/egoOkLifePositionChartColors';

const LIFE_POSITION_POLE_TOKEN =
  /자기긍정|타인긍정|자기부정|타인부정|자기 긍정|타인 긍정|자기 부정|타인 부정/g;

const LIFE_POSITION_POLE_COMPACT = new Set([
  '자기긍정',
  '타인긍정',
  '자기부정',
  '타인부정',
]);

function normalizePoleToken(token: string): string {
  return token.replace(/\s+/g, '');
}

function isLifePositionPoleToken(token: string): boolean {
  return LIFE_POSITION_POLE_COMPACT.has(normalizePoleToken(token));
}

function lifePositionPolePositive(token: string): boolean {
  return normalizePoleToken(token).endsWith('긍정');
}

export function lifePositionPoleLabelStyle(positive: boolean): CSSProperties {
  return {
    color: positive ? LIFE_POSITION_POLE_LABEL_POSITIVE : LIFE_POSITION_POLE_LABEL_NEGATIVE,
  };
}

/** 인생태도 설명 — `자기긍정`·`타인부정` 등 결과 극 색 (파랑/빨강) */
export function LifePositionPoleSpan({
  token,
  className = '',
}: {
  token: string;
  className?: string;
}) {
  const compact = normalizePoleToken(token);
  if (!LIFE_POSITION_POLE_COMPACT.has(compact)) {
    return <>{token}</>;
  }
  return (
    <span
      className={`font-semibold ${className}`.trim()}
      style={lifePositionPoleLabelStyle(lifePositionPolePositive(compact))}
    >
      {compact}
    </span>
  );
}

/** 판정 「자기긍정·타인부정」 */
export function LifePositionJudgmentBracket({ bracket }: { bracket: string }) {
  const trimmed = bracket.trim();
  if (!trimmed.startsWith('「') || !trimmed.endsWith('」')) {
    return <LifePositionProseText text={bracket} />;
  }
  const inner = trimmed.slice(1, -1);
  const parts = inner.split('·').filter(Boolean);
  if (!parts.length || !parts.every((p) => LIFE_POSITION_POLE_COMPACT.has(p))) {
    return <LifePositionProseText text={bracket} />;
  }
  return (
    <span>
      「
      {parts.map((p, i) => (
        <span key={p}>
          {i > 0 ? '·' : null}
          <LifePositionPoleSpan token={p} />
        </span>
      ))}
      」
    </span>
  );
}

/** 인생태도 탭 본문 — 극 토큰 색 + 나머지 Plus243KeyText */
export function LifePositionProseText({
  text,
  onLight = false,
}: {
  text: string;
  onLight?: boolean;
}) {
  const nodes: ReactNode[] = [];
  let last = 0;
  const matcher = new RegExp(LIFE_POSITION_POLE_TOKEN.source, 'g');
  let match: RegExpExecArray | null;
  while ((match = matcher.exec(text)) !== null) {
    const index = match.index;
    if (index > last) {
      nodes.push(
        <Plus243KeyText key={`lp-pre-${last}`} text={text.slice(last, index)} onLight={onLight} />,
      );
    }
    const raw = match[0];
    if (isLifePositionPoleToken(raw)) {
      nodes.push(<LifePositionPoleSpan key={`lp-pole-${index}`} token={raw} />);
    } else {
      nodes.push(<Plus243KeyText key={`lp-fallback-${index}`} text={raw} onLight={onLight} />);
    }
    last = index + raw.length;
  }
  if (last === 0) {
    return <Plus243KeyText text={text} onLight={onLight} />;
  }
  if (last < text.length) {
    nodes.push(<Plus243KeyText key={`lp-post-${last}`} text={text.slice(last)} onLight={onLight} />);
  }
  return <>{nodes}</>;
}