'use client';

import type { ReactNode } from 'react';
import EgoOkInnerMindOverviewChart from '@/components/tests/egoOk/EgoOkInnerMindOverviewChart';
import {
  InnerMindGapPctLabel,
  InnerMindSignHighlightProse,
} from '@/components/tests/egoOk/InnerMindGapPctLabel';
import { INNER_MIND_GAP_SIGN_CLASS } from '@/lib/egoOkInnerMind';
import { ReportInsightBlock } from '@/components/tests/egoOk/egoOkReportInsight';
import {
  EgoOkScaleOrdinalBadge,
  SCALE_COPY_TEXT,
  SCALE_COPY_TEXT_COMPACT,
  ScaleGraphSideCard,
} from '@/components/tests/egoOk/EgoOkReportScaleBreakdownSection';
import {
  buildInnerMindAnalysisRows,
  buildInnerMindOverviewSummary,
  formatInnerMindPeakEgoLabel,
  innerMindBandTone,
  type InnerMindGapBand,
  INNER_MIND_GAP_BAND_LABEL,
  INNER_MIND_GAP_PCT_MILD_MIN,
  INNER_MIND_GAP_PCT_RULES,
  INNER_MIND_GAP_REFERENCE_EXAMPLES,
  INNER_MIND_SCORE_MAX,
  INNER_MIND_SCORE_MIN,
  INNER_MIND_SIGN_LEGEND,
  type InnerMindAnalysisRow,
  type InnerMindPair,
} from '@/lib/egoOkInnerMind';
import {
  EGO_OK_REPORT_READABLE_BODY,
  EGO_OK_REPORT_READABLE_BODY_COMPACT,
  EgoOkReportAccentBody,
  EgoOkReportInsightSectionLabel,
  EgoOkReportReadableLines,
} from '@/components/tests/egoOk/egoOkReportReadable';
import { Plus243KeyText } from '@/components/tests/egoOk/Plus243Display';

const HERO_CARD_TITLE: Record<string, string> = {
  '한눈 요약': 'text-sky-300',
  '해석 기준': 'text-violet-300',
  '주의 포인트': 'text-rose-300',
};

/** 쌍별 분석 제목 — 겉·속 연결 화살표 */
const INNER_MIND_PAIR_LINK_CLASS =
  'mx-1.5 inline-flex shrink-0 items-center justify-center rounded-md bg-slate-700/80 px-2 py-0.5 text-[15px] font-bold leading-none tracking-tight text-violet-100 ring-1 ring-violet-300/45 sm:mx-2 sm:text-base';

/** CP·NP·U+·U− 등 쌍 코드 — 동일 글자 크기(모노 제거) */
const INNER_MIND_PAIR_ID_CLASS = 'text-sm font-bold leading-none tracking-wide sm:text-base';

const INNER_MIND_METRIC_SEP = 'mx-2 shrink-0 font-bold leading-none text-slate-400/90 select-none';

function innerMindMetricStripShell(band: InnerMindGapBand): string {
  const base = 'inline-flex max-w-full flex-wrap items-center gap-y-0.5 rounded-md px-2.5 py-1.5 ring-1';
  if (band === 'aligned') return `${base} bg-emerald-950/25 ring-emerald-400/30`;
  if (band === 'mild') return `${base} bg-sky-950/30 ring-sky-400/28`;
  if (band === 'notice') return `${base} bg-amber-950/22 ring-amber-400/32`;
  return `${base} bg-rose-950/28 ring-rose-400/35`;
}

function innerMindBandVerdictChip(band: InnerMindGapBand): string {
  const base = 'rounded-md px-2 py-0.5 text-xs font-bold leading-snug ring-1 sm:text-[13px]';
  if (band === 'aligned') return `${base} bg-emerald-500/20 text-emerald-100 ring-emerald-300/40`;
  if (band === 'mild') return `${base} bg-sky-500/20 text-sky-100 ring-sky-300/40`;
  if (band === 'notice') return `${base} bg-amber-500/20 text-amber-50 ring-amber-300/45`;
  return `${base} bg-rose-500/20 text-rose-100 ring-rose-300/45`;
}

function InnerMindCriteriaTableShell({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-lg border border-white/10 bg-black/25 ring-1 ring-white/5">
      {children}
    </div>
  );
}

function InnerMindGapCriteriaTable({ compact }: { compact?: boolean }) {
  const cell = compact ? 'px-2 py-1 text-[10px] sm:text-[11px]' : 'px-2.5 py-1.5 text-[11px] sm:text-xs';
  const head = `${cell} font-semibold text-slate-400`;
  return (
    <InnerMindCriteriaTableShell>
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-b border-white/10 bg-white/[0.04]">
            <th className={head}>차이%</th>
            <th className={head}>판정</th>
            <th className={head}>참고</th>
          </tr>
        </thead>
        <tbody>
          {INNER_MIND_GAP_PCT_RULES.map((rule) => (
            <tr key={rule.band} className="border-b border-white/5 last:border-0">
              <td className={`${cell} font-mono font-semibold tabular-nums ${innerMindBandTone(rule.band)}`}>
                {rule.rangeLabel}
              </td>
              <td className={`${cell} font-semibold text-white`}>{rule.label}</td>
              <td className={`${cell} text-slate-300`}>{rule.counselHint}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className={`border-t border-white/10 px-2.5 py-2 text-slate-400 ${compact ? 'text-[10px]' : 'text-[11px]'} leading-snug`}>
        겉(이고)·속(오케이) 척도 합 각 <span className="font-mono text-slate-300">{INNER_MIND_SCORE_MIN}~{INNER_MIND_SCORE_MAX}점</span>
        . 차이%는 |속−겉| 점수 차이에 <span className="text-slate-300">평균 에너지 가중</span>을 곱한 값(0~100)입니다.
      </p>
      <table className="w-full border-collapse border-t border-white/10 text-left">
        <thead>
          <tr className="bg-white/[0.03]">
            <th className={head}>겉 점</th>
            <th className={head}>속 점</th>
            <th className={head}>차이점</th>
            <th className={head}>→ 차이%</th>
            <th className={head}>구간</th>
          </tr>
        </thead>
        <tbody>
          {INNER_MIND_GAP_REFERENCE_EXAMPLES.map((ex) => (
            <tr key={`${ex.egoScore}-${ex.okScore}`} className="border-t border-white/5">
              <td className={`${cell} font-mono tabular-nums text-slate-200`}>{ex.egoScore}</td>
              <td className={`${cell} font-mono tabular-nums text-slate-200`}>{ex.okScore}</td>
              <td className={`${cell} font-mono tabular-nums text-slate-300`}>{ex.gapPoints}</td>
              <td className={`${cell} font-mono font-semibold tabular-nums ${innerMindBandTone(ex.band)}`}>
                {ex.gapPct}%
              </td>
              <td className={`${cell} text-slate-300`}>{INNER_MIND_GAP_BAND_LABEL[ex.band]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </InnerMindCriteriaTableShell>
  );
}

function InnerMindSignLegend({ compact }: { compact?: boolean }) {
  const body = compact ? EGO_OK_REPORT_READABLE_BODY_COMPACT : EGO_OK_REPORT_READABLE_BODY;
  const gap = compact ? 'space-y-2' : 'space-y-2.5';
  return (
    <ul className={`${gap} ${body} m-0 list-none p-0`}>
      {INNER_MIND_SIGN_LEGEND.map((row) => {
        const isPlus = row.sign === '+';
        const signClass = isPlus
          ? `bg-orange-500/15 ring-orange-400/30 ${INNER_MIND_GAP_SIGN_CLASS.plus.onDark}`
          : `bg-sky-500/15 ring-sky-400/30 ${INNER_MIND_GAP_SIGN_CLASS.minus.onDark}`;
        const headlineClass = isPlus ? 'text-orange-100' : 'text-sky-100';
        return (
          <li key={row.sign} className="flex gap-2.5">
            <span
              aria-hidden
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-xl font-black leading-none ring-1 ${signClass}`}
            >
              {row.sign}
            </span>
            <div className="min-w-0 flex-1">
              <p className={`m-0 text-sm font-semibold leading-snug ${headlineClass}`}>{row.headline}</p>
              <p className={`m-0 mt-1 ${body}`}>
                <InnerMindSignHighlightProse text={row.detail} tone="onDark" />
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function InnerMindHeroCard({
  title,
  children,
  compact = false,
}: {
  title: string;
  children: ReactNode;
  compact?: boolean;
}) {
  return (
    <ScaleGraphSideCard
      compact={compact}
      title={title}
      titleClassName={HERO_CARD_TITLE[title] ?? 'text-slate-300'}
    >
      {children}
    </ScaleGraphSideCard>
  );
}

function InnerMindAnalysisRow({
  row,
  index,
  compact = false,
}: {
  row: InnerMindAnalysisRow;
  index: number;
  compact?: boolean;
}) {
  const needsCare = row.band !== 'aligned';
  const badgeTone =
    row.band === 'urgent' ? 'priority' : row.band === 'notice' || row.band === 'mild' ? 'caution' : 'neutral';
  const bodyLead = compact ? EGO_OK_REPORT_READABLE_BODY_COMPACT : EGO_OK_REPORT_READABLE_BODY;
  const rowPad = compact ? 'gap-2 px-2.5 py-2 sm:px-3' : 'gap-2.5 px-3 py-3 first:border-t-0 sm:gap-3 sm:px-4';

  return (
    <li className={`flex items-start border-t border-white/10 first:border-t-0 ${rowPad}`}>
      <EgoOkScaleOrdinalBadge n={index + 1} tone={badgeTone} compact={compact} />
      <div className={`min-w-0 flex-1 ${bodyLead}`}>
        <p
          className={`flex flex-wrap items-center gap-x-0 gap-y-0.5 text-slate-100 ${compact ? 'leading-snug' : ''}`}
        >
          <span className="inline-flex flex-wrap items-baseline gap-x-1.5">
            <span className={INNER_MIND_PAIR_ID_CLASS}>{row.egoShort}</span>
            <span className={`font-normal text-slate-400 ${compact ? 'text-sm' : 'text-sm sm:text-base'}`}>
              {row.egoLabel}
            </span>
          </span>
          <span className={INNER_MIND_PAIR_LINK_CLASS} aria-hidden title="겉·속 쌍">
            ↔
          </span>
          <span className={`${INNER_MIND_PAIR_ID_CLASS} text-fuchsia-200/95`}>{row.okShort}</span>
        </p>
        <p className={compact ? 'mt-1.5' : 'mt-2'}>
          <span
            className={`${innerMindMetricStripShell(row.band)} ${compact ? 'text-xs leading-snug' : 'text-sm leading-snug'}`}
          >
            <span className="inline-flex shrink-0 items-baseline whitespace-nowrap">
              <span className="text-slate-100">겉({row.egoShort})</span>
              <span className="ml-1 font-semibold tabular-nums text-sky-200">{row.egoScore}점</span>
            </span>
            <span className={INNER_MIND_METRIC_SEP} aria-hidden>
              ·
            </span>
            <span className="inline-flex shrink-0 items-baseline whitespace-nowrap">
              <span className="text-slate-100">속({row.okShort})</span>
              <span className="ml-1 font-semibold tabular-nums text-fuchsia-200">{row.okScore}점</span>
            </span>
            <span className={INNER_MIND_METRIC_SEP} aria-hidden>
              ·
            </span>
            <span className="inline-flex shrink-0 items-baseline whitespace-nowrap">
              <span className="text-slate-100">차이(</span>
              <InnerMindGapPctLabel
                okMinusEgo={row.okMinusEgo}
                gapPct={row.gapPct}
                tone="onDark"
                valueClassName={`font-semibold tabular-nums ${innerMindBandTone(row.band)}`}
                className="inline-flex items-baseline gap-px"
              />
              <span className="text-slate-100">)</span>
            </span>
            <span className={INNER_MIND_METRIC_SEP} aria-hidden>
              ·
            </span>
            <span className={innerMindBandVerdictChip(row.band)}>{row.bandLabel}</span>
          </span>
        </p>

        <div
          className={`rounded-lg border border-white/15 bg-slate-950/45 ${
            compact ? 'mt-2 space-y-3 px-2.5 py-2.5' : 'mt-3 space-y-3.5 px-3 py-3'
          }`}
        >
          <div>
            <EgoOkReportInsightSectionLabel tone="summary">한 줄 해석</EgoOkReportInsightSectionLabel>
            <p className={`mt-1.5 ${bodyLead}`}>
              <Plus243KeyText text={row.summary} />
            </p>
          </div>
          {needsCare ? (
            <>
              <div className="border-t border-white/10 pt-2.5">
                <EgoOkReportInsightSectionLabel tone="caution">주의 신호</EgoOkReportInsightSectionLabel>
                <EgoOkReportReadableLines lines={row.watchSignals} compact={compact} />
              </div>
              <div className="border-t border-white/10 pt-2.5">
                <EgoOkReportInsightSectionLabel tone="remedy">상담 포인트</EgoOkReportInsightSectionLabel>
                <EgoOkReportReadableLines lines={row.counselPoints} compact={compact} />
              </div>
            </>
          ) : (
            <p className={`mt-1.5 ${bodyLead}`}>
              <Plus243KeyText text={row.counselPoints[0]} />
            </p>
          )}
        </div>
      </div>
    </li>
  );
}

export default function EgoOkInnerMindPanel({
  pairs,
  compactTab = false,
}: {
  pairs: InnerMindPair[];
  compactTab?: boolean;
}) {
  const rows = buildInnerMindAnalysisRows(pairs);
  const overview = buildInnerMindOverviewSummary(rows);
  const alertRows = rows.filter((row) => row.band !== 'aligned');
  const peak = [...rows].sort((a, b) => b.gapPct - a.gapPct)[0];
  const titleText = compactTab ? SCALE_COPY_TEXT_COMPACT : SCALE_COPY_TEXT;

  return (
    <>
      <div className="mx-auto w-full max-w-[753px]">
        <ReportInsightBlock tone="indigo" compact className={compactTab ? '!p-2.5' : undefined}>
          <div
            className={
              compactTab
                ? 'flex w-full flex-col items-stretch gap-2 lg:flex-row lg:items-center lg:gap-3'
                : 'flex w-full flex-col items-stretch gap-4 lg:flex-row lg:items-center lg:gap-4'
            }
          >
            <div className="mx-auto flex w-[16.75rem] max-w-full shrink-0 flex-col items-stretch gap-2 lg:mx-0 lg:shrink-0">
              <EgoOkInnerMindOverviewChart rows={rows} />
            </div>
            <div className={`flex min-w-0 w-full flex-1 flex-col ${compactTab ? 'gap-2' : 'gap-2.5'}`}>
              <InnerMindHeroCard compact={compactTab} title="한눈 요약">
                <p className={compactTab ? EGO_OK_REPORT_READABLE_BODY_COMPACT : EGO_OK_REPORT_READABLE_BODY}>
                  {overview}
                </p>
              </InnerMindHeroCard>
              <InnerMindHeroCard compact={compactTab} title="해석 기준">
                <InnerMindSignLegend compact={compactTab} />
                <p
                  className={`${compactTab ? 'mb-1.5 mt-2' : 'mb-2 mt-2.5 sm:mt-3'} text-sm font-semibold text-violet-200/90`}
                >
                  차이% 구간
                </p>
                <InnerMindGapCriteriaTable compact={compactTab} />
              </InnerMindHeroCard>
              {alertRows.length > 0 && peak ? (
                <InnerMindHeroCard compact={compactTab} title="주의 포인트">
                  <p className={compactTab ? EGO_OK_REPORT_READABLE_BODY_COMPACT : EGO_OK_REPORT_READABLE_BODY}>
                    차이 {INNER_MIND_GAP_PCT_MILD_MIN}% 이상 {alertRows.length}쌍 · 가장 큼{' '}
                    {formatInnerMindPeakEgoLabel(peak)}
                  </p>
                </InnerMindHeroCard>
              ) : (
                <InnerMindHeroCard compact={compactTab} title="주의 포인트">
                  <p className={compactTab ? EGO_OK_REPORT_READABLE_BODY_COMPACT : EGO_OK_REPORT_READABLE_BODY}>
                    네 쌍 모두 동일수준입니다. 겉·속 균형 유지를 중심으로 보면 됩니다.
                  </p>
                </InnerMindHeroCard>
              )}
            </div>
          </div>
        </ReportInsightBlock>
      </div>

      <div className={`mx-auto w-full max-w-[753px] ${compactTab ? 'mt-2' : 'mt-4'}`}>
        <ReportInsightBlock
          tone="sky"
          compact={compactTab}
          className={compactTab ? 'overflow-hidden !p-2.5' : 'overflow-hidden'}
        >
          <section className={compactTab ? 'space-y-1.5' : 'space-y-3'}>
            <p className={`${compactTab ? 'mb-1' : 'mb-2'} font-semibold text-slate-100 ${titleText}`}>
              쌍별 속마음 분석
            </p>
            <ol className="divide-y divide-white/10 rounded-xl border border-white/10 bg-black/15">
              {rows.map((row, index) => (
                <InnerMindAnalysisRow key={row.egoId} row={row} index={index} compact={compactTab} />
              ))}
            </ol>
          </section>
        </ReportInsightBlock>
      </div>
    </>
  );
}