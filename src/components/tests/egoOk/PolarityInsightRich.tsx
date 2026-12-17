'use client';

import { egoOkReportAccentPolarityToken } from '@/components/tests/egoOk/egoOkReportTextAccent';

const TOKEN =
  /(강한 주의|고강도 주의|즉시 개입|경미 주의|5자아|CP|NP|FC|AC|(?<![A-Za-z])A(?![A-Za-z])|[0-9]+%|부정|권장|주의)/g;

/** 부정성 분석 히어로 카드 — 리포트 공통 강조 규칙 */
export function PolarityInsightRich({ text }: { text: string }) {
  const parts = text.split(TOKEN);
  return (
    <>
      {parts.map((part, index) => {
        const color = egoOkReportAccentPolarityToken(part);
        if (!part) return null;
        return color ? (
          <span key={`${index}-${part}`} className="font-medium" style={{ color }}>
            {part}
          </span>
        ) : (
          <span key={`${index}-${part}`}>{part}</span>
        );
      })}
    </>
  );
}