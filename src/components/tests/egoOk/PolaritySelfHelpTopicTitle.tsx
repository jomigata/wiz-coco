'use client';

import { EGO_OK_REPORT_ACCENT_SPAN_CLASS } from '@/components/tests/egoOk/egoOkReportAccentRender';
import { egoOkReportAccentScaleId } from '@/components/tests/egoOk/egoOkReportTextAccent';

const POLARITY_TOPIC_TITLE =
  /^(CP|NP|A|FC|AC)\s*·\s*부정\s*(\d+%)(?:\s*—\s*(.+))?$/;

/** 부정성 자율치료 — 이번 주 실천 주제 한 줄 (자아 강조 · 부정 % 흐림) */
export function PolaritySelfHelpTopicTitle({ title }: { title: string }) {
  const match = title.trim().match(POLARITY_TOPIC_TITLE);
  if (!match) {
    return (
      <p className="mt-0.5 text-sm font-medium leading-snug text-slate-100 [word-break:keep-all]">
        {title}
      </p>
    );
  }
  const [, scaleId, pct, tail] = match;
  const color = egoOkReportAccentScaleId(scaleId!);
  return (
    <p className="mt-0.5 text-[15px] leading-snug sm:text-base [word-break:keep-all]">
      <span
        className={`font-semibold ${EGO_OK_REPORT_ACCENT_SPAN_CLASS}`}
        style={color ? { color } : undefined}
      >
        {scaleId}
      </span>
      <span className="font-normal text-slate-400/95"> · 부정 </span>
      <span className="font-normal tabular-nums text-slate-500/85">{pct}</span>
      {tail ? (
        <>
          <span className="text-slate-400/90"> — </span>
          <span className="font-medium text-slate-100">{tail}</span>
        </>
      ) : null}
    </p>
  );
}