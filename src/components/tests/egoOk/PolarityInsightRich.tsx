'use client';

import { egoOkReportAccentPolarityToken } from '@/components/tests/egoOk/egoOkReportTextAccent';
import { renderReportTextWithAccentCap } from '@/components/tests/egoOk/egoOkReportAccentRender';

const TOKEN =
  /(강한 주의|고강도 주의|즉시 개입|경미 주의|5자아|CP|NP|FC|AC|(?<![A-Za-z])A(?![A-Za-z])|[0-9]+%|부정|권장|주의)/g;

/** 부정성 분석 히어로 카드 — 문장당 핵심어 1~2개 강조 */
export function PolarityInsightRich({ text }: { text: string }) {
  return (
    <>
      {renderReportTextWithAccentCap(text, TOKEN, egoOkReportAccentPolarityToken, {
        keyPrefix: 'p',
        maxPerSentence: 'auto',
      })}
    </>
  );
}