'use client';

import { InnerMindBidirectionalGapBar } from '@/components/tests/egoOk/InnerMindBidirectionalGapBar';
import {
  EGO_OK_OVERVIEW_CHART_CARD_SHELL,
  EGO_OK_OVERVIEW_CHART_SURFACE_BG,
  OVERVIEW_BAR_CHART_VALUE_COL_CLASS,
} from '@/components/tests/egoOk/egoOkOverviewBarChartLayout';
import {
  INNER_MIND_GAP_BAND_LABEL,
  INNER_MIND_GAP_PCT_ALIGNED_MAX,
  innerMindGapValueTextClass,
  type InnerMindAnalysisRow,
} from '@/lib/egoOkInnerMind';
import { InnerMindGapPctLabel } from '@/components/tests/egoOk/InnerMindGapPctLabel';

const TITLE_DIAMOND_CLASS =
  'inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-sm bg-violet-500/15 text-xs font-black leading-none text-violet-700';

/** 겉·속 차이 — 중앙 0%, 인생태도와 동일 4단 강도 막대(− 좌 · + 우) */
export default function EgoOkInnerMindOverviewChart({ rows }: { rows: InnerMindAnalysisRow[] }) {
  return (
    <div
      className={`w-[16.75rem] max-w-full shrink-0 ${EGO_OK_OVERVIEW_CHART_CARD_SHELL}`}
      style={{ backgroundColor: EGO_OK_OVERVIEW_CHART_SURFACE_BG }}
    >
      <p className="flex items-center justify-center gap-1.5 text-center text-sm font-bold leading-snug text-slate-800">
        <span className={TITLE_DIAMOND_CLASS} aria-hidden>
          ◈
        </span>
        <span>
          <span className="text-sky-600">겉</span>
          <span className="text-slate-800">·</span>
          <span className="text-orange-600">속마음</span>
          <span className="text-slate-800"> 차이</span>
        </span>
        <span className={TITLE_DIAMOND_CLASS} aria-hidden>
          ◈
        </span>
      </p>
      <div className="mt-2 border-b border-slate-500/25" />
      <div className="pt-3">
        <div className={`${OVERVIEW_BAR_CHART_VALUE_COL_CLASS} mb-2`}>
          <span aria-hidden />
          <p className="text-center text-[10px] font-semibold leading-none text-slate-700">0%</p>
          <span aria-hidden />
        </div>
        <div className={OVERVIEW_BAR_CHART_VALUE_COL_CLASS}>
          {rows.map((row) => {
            const valueTone = innerMindGapValueTextClass(row.okMinusEgo, 'onLight');
            return (
              <div key={row.egoId} className="contents">
                <span className="font-mono text-xs font-bold text-slate-700">{row.egoShort}</span>
                <InnerMindBidirectionalGapBar
                  okMinusEgo={row.okMinusEgo}
                  gapPct={row.gapPct}
                />
                <InnerMindGapPctLabel
                  okMinusEgo={row.okMinusEgo}
                  gapPct={row.gapPct}
                  tone="onLight"
                  attachSignToValue
                  signFollowsValueColor
                  signGlyphClassName={`text-sm font-black leading-none sm:text-base ${valueTone}`}
                  valueClassName={`font-mono text-xs font-bold tabular-nums tracking-tight sm:text-[13px] ${valueTone}`}
                />
              </div>
            );
          })}
        </div>
        <p className="mt-3 text-center text-[10px] font-semibold leading-snug text-slate-600">
          {INNER_MIND_GAP_PCT_ALIGNED_MAX}%이하 ({INNER_MIND_GAP_BAND_LABEL.aligned})
        </p>
      </div>
    </div>
  );
}