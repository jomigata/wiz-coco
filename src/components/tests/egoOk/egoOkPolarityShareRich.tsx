import type { ReactNode } from 'react';

const POLE_PCT_COLOR = {
  긍정: '#5ec8e8',
  부정: '#ff6b7a',
} as const;

export type PolarityShareSegment =
  | { kind: 'text'; text: string }
  | { kind: 'share'; pole: '긍정' | '부정'; pct: number; raw: number };

const POLE_SHARE_RE = /(긍정|부정) (\d+)%\((\d+)점\)/g;

/** `부정 56%` 또는 `부정 56%(20점)` — %만 색, 점수는 선택 */
export function PolarityShareRich({
  pole,
  pct,
  raw,
  showScore = true,
}: {
  pole: '긍정' | '부정';
  pct: number;
  raw: number;
  /** 부정성 탭 등 — %만 표시 */
  showScore?: boolean;
}) {
  return (
    <>
      {pole}{' '}
      <span className="tabular-nums font-bold" style={{ color: POLE_PCT_COLOR[pole] }}>
        {pct}%
      </span>
      {showScore ? (
        <span className="text-[0.82em] text-white tabular-nums align-baseline">({raw}점)</span>
      ) : null}
    </>
  );
}

export function splitTextWithPolarityShares(text: string): PolarityShareSegment[] {
  const out: PolarityShareSegment[] = [];
  let last = 0;
  const re = new RegExp(POLE_SHARE_RE.source, 'g');
  let match = re.exec(text);
  while (match) {
    const index = match.index;
    if (index > last) {
      out.push({ kind: 'text', text: text.slice(last, index) });
    }
    out.push({
      kind: 'share',
      pole: match[1] as '긍정' | '부정',
      pct: Number(match[2]),
      raw: Number(match[3]),
    });
    last = index + match[0].length;
    match = re.exec(text);
  }
  if (last < text.length) {
    out.push({ kind: 'text', text: text.slice(last) });
  }
  return out.length ? out : [{ kind: 'text', text }];
}

export function renderTextWithPolarityShares(
  text: string,
  renderPlain: (chunk: string, key: string) => ReactNode,
): ReactNode[] {
  return splitTextWithPolarityShares(text).map((seg, index) => {
    if (seg.kind === 'share') {
      return <PolarityShareRich key={`share-${index}`} pole={seg.pole} pct={seg.pct} raw={seg.raw} />;
    }
    return renderPlain(seg.text, `plain-${index}`);
  });
}