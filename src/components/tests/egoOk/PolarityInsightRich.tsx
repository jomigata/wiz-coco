'use client';

const TOKEN =
  /(강한 주의|고강도 주의|즉시 개입|경미 주의|5자아|CP|NP|FC|AC|(?<![A-Za-z])A(?![A-Za-z])|[0-9]+%|부정|권장|주의)/g;

const TONE: Record<string, string> = {
  CP: '#fb7185',
  NP: '#34d399',
  A: '#7dd3fc',
  FC: '#fbbf24',
  AC: '#c4b5fd',
  권장: '#6ee7b7',
  '경미 주의': '#fbbf24',
  주의: '#fb923c',
  '강한 주의': '#fb7185',
  '고강도 주의': '#f43f5e',
  '즉시 개입': '#f43f5e',
  부정: '#fda4af',
  '5자아': '#bae6fd',
};

function toneFor(part: string): string | undefined {
  if (TONE[part]) return TONE[part];
  if (/^\d+%$/.test(part)) return '#fda4af';
  return undefined;
}

/** 부정성 분석 히어로 카드 — 자아·%·구간 키워드 색 구분 */
export function PolarityInsightRich({ text }: { text: string }) {
  const parts = text.split(TOKEN);
  return (
    <>
      {parts.map((part, index) => {
        const color = toneFor(part);
        if (!part) return null;
        return color ? (
          <span key={`${index}-${part}`} className="font-semibold" style={{ color }}>
            {part}
          </span>
        ) : (
          <span key={`${index}-${part}`}>{part}</span>
        );
      })}
    </>
  );
}