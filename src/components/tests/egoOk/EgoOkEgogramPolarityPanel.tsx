'use client';

import type { ReactNode } from 'react';
import { PolarityInsightRich } from '@/components/tests/egoOk/PolarityInsightRich';
import EgoOkEgogramPolarityOverviewChart from '@/components/tests/egoOk/EgoOkEgogramPolarityOverviewChart';
import { ReportInsightBlock } from '@/components/tests/egoOk/egoOkReportInsight';
import { PolarityShareRich } from '@/components/tests/egoOk/egoOkPolarityShareRich';
import { SCALE_COPY_TEXT } from '@/components/tests/egoOk/EgoOkReportScaleBreakdownSection';
import { EGO_SCALE_PATTERN_ORDER } from '@/lib/egogram243Plus';
import {
  buildEgogramPolarityOverviewSummary,
  buildEgogramPolarityRows,
  negativeBandTone,
  type EgogramPolarityRow,
} from '@/lib/egoOkEgogramPolarity';
import type { EgoOkScaleScore } from '@/lib/egoOkScoring';

function PosterSectionTitle({ no, ko }: { no: string; ko: string }) {
  return (
    <p className={`mb-2 font-semibold text-slate-100 ${SCALE_COPY_TEXT}`}>
      <span className="mr-2 tabular-nums text-sky-300">{no}</span>
      {ko}
    </p>
  );
}

const POLARITY_CARD_TITLE: Record<string, string> = {
  '한눈 요약': 'text-sky-300',
  '해석 기준': 'text-violet-300',
  '주의 포인트': 'text-rose-300',
};

function PolarityInsightCard({ title, children }: { title: string; children: ReactNode }) {
  const titleClass = POLARITY_CARD_TITLE[title] ?? 'text-slate-300';
  return (
    <div className="w-full rounded-lg border border-white/15 bg-black/25 px-3 py-3 sm:px-4 sm:py-3.5">
      <p className={`font-semibold ${titleClass} ${SCALE_COPY_TEXT}`}>{title}</p>
      <div className={`mt-2 text-slate-200 [word-break:keep-all] ${SCALE_COPY_TEXT}`}>{children}</div>
    </div>
  );
}

function cautionLinesForRow(row: EgogramPolarityRow): string[] {
  if (row.band === 'within40') {
    return row.cautions[0] ? [row.cautions[0]] : [];
  }
  return row.cautions.filter((line) => !/^부정 \d+%/.test(line) && !line.includes('5지선다'));
}

function EgoPolarityAnalysisRow({ row, index }: { row: EgogramPolarityRow; index: number }) {
  const needsCare = row.band !== 'within40';
  const priority = ['51-55', '56-60', 'over60'].includes(row.band);
  const numberClass = priority
    ? 'bg-rose-500/20 text-rose-50 ring-rose-400/35'
    : needsCare
      ? 'bg-amber-500/15 text-amber-50 ring-amber-400/30'
      : 'bg-white/10 text-slate-100 ring-white/15';
  const cautionLines = cautionLinesForRow(row);

  return (
    <li
      className={`flex flex-col gap-2 border-t border-white/10 px-3 py-3 first:border-t-0 sm:flex-row sm:items-start sm:gap-4 sm:px-4 ${
        priority ? 'bg-rose-950/15' : needsCare ? 'bg-white/[0.03]' : ''
      }`}
    >
      <div className="flex min-w-[5.5rem] shrink-0 items-center gap-2 sm:flex-col sm:items-start sm:gap-1">
        <span
          className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-sm font-bold ring-1 ${numberClass}`}
        >
          {index + 1}
        </span>
      </div>
      <div className="min-w-0 flex-1 text-sm leading-relaxed text-slate-300 sm:text-[15px]">
        <p className="text-sm font-semibold text-slate-100 sm:text-base">
          {row.id}
          <span className="ml-1.5 font-normal text-slate-400">{row.label}</span>
          <span className={`ml-2 text-xs font-semibold ${negativeBandTone(row.band)}`}>{row.bandLabel}</span>
        </p>
        <p className="mt-1 text-xs text-slate-400 sm:text-sm">
          긍정 <span className="font-medium text-sky-300/90 tabular-nums">{row.positivePct}%</span>
          <span className="text-slate-600"> · </span>
          <PolarityShareRich pole="부정" pct={row.negativePct} raw={row.negativeRaw} />
        </p>

        <div className="mt-3 space-y-2.5 rounded-lg border border-white/10 bg-black/20 px-3 py-2.5">
          <div>
            <p className="text-[11px] font-semibold tracking-wide text-emerald-200/90">긍정 기능</p>
            <ul className="mt-1 list-inside list-disc text-slate-300">
              {row.strengths.map((line) => (
                <li key={line.slice(0, 28)}>{line}</li>
              ))}
            </ul>
          </div>
          {needsCare ? (
            <>
              <div>
                <p className="text-[11px] font-semibold tracking-wide text-amber-200/90">주의 신호</p>
                <ul className="mt-1 list-inside list-disc text-slate-300">
                  {cautionLines.map((line) => (
                    <li key={line.slice(0, 28)}>{line}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-[11px] font-semibold tracking-wide text-indigo-200/90">대책</p>
                <ul className="mt-1 list-inside list-disc text-slate-300">
                  {row.remedies.map((line) => (
                    <li key={line.slice(0, 28)}>{line}</li>
                  ))}
                </ul>
              </div>
            </>
          ) : (
            <p className="text-emerald-200/90">{cautionLines[0]}</p>
          )}
        </div>
      </div>
    </li>
  );
}

function orderPolarityRows(rows: EgogramPolarityRow[]): EgogramPolarityRow[] {
  const byId = Object.fromEntries(rows.map((row) => [row.id, row]));
  return EGO_SCALE_PATTERN_ORDER.flatMap((id) => (byId[id] ? [byId[id]!] : []));
}

export default function EgoOkEgogramPolarityPanel({ egogram }: { egogram: EgoOkScaleScore[] }) {
  const rows = orderPolarityRows(buildEgogramPolarityRows(egogram));
  const overview = buildEgogramPolarityOverviewSummary(egogram);
  const alertRows = rows.filter((row) => row.band !== 'within40');
  const peak = [...rows].sort((a, b) => b.negativePct - a.negativePct)[0];

  return (
    <>
      <div className="mx-auto w-full max-w-[753px]">
        <ReportInsightBlock tone="indigo" compact>
          <div className="flex w-full flex-col items-stretch gap-4 lg:flex-row lg:items-start lg:justify-between lg:gap-4">
            <div className="flex min-w-0 w-full flex-1 flex-col gap-2.5">
              <PolarityInsightCard title="한눈 요약">
                <PolarityInsightRich text={overview} />
              </PolarityInsightCard>
              <PolarityInsightCard title="해석 기준">
                <PolarityInsightRich text="부정 40% 이하가 권장이며, 41%부터 구간별 주의·대책 강도가 높아집니다. 특히 51% 이상은 '강한 주의'가 요청됩니다." />
              </PolarityInsightCard>
              {alertRows.length > 0 && peak ? (
                <PolarityInsightCard title="주의 포인트">
                  <PolarityInsightRich
                    text={`부정 41% 이상 ${alertRows.length}개 자아 · 가장 높음 ${peak.id} ${peak.negativePct}%`}
                  />
                </PolarityInsightCard>
              ) : (
                <PolarityInsightCard title="주의 포인트">
                  <PolarityInsightRich text="5자아 모두 부정 40% 이하 — 9단계·강점 유지를 중심으로 보면 됩니다." />
                </PolarityInsightCard>
              )}
            </div>
            <div className="mx-auto flex w-[16.75rem] max-w-full shrink-0 flex-col items-stretch gap-2 lg:mx-0 lg:shrink-0">
              <EgoOkEgogramPolarityOverviewChart rows={rows} />
            </div>
          </div>
        </ReportInsightBlock>
      </div>

      <div className="mx-auto mt-4 w-full max-w-[753px]">
        <ReportInsightBlock tone="sky" className="overflow-hidden">
          <div className="grid gap-5">
            <section className="space-y-3">
              <PosterSectionTitle no="01" ko="자아별 부정성 분석" />
              <p className={`text-slate-400 ${SCALE_COPY_TEXT}`}>
                CP → NP → A → FC → AC 순으로 긍정 기능·주의·대책을 정리했습니다.
              </p>
              <ol className="divide-y divide-white/10 rounded-xl border border-white/10 bg-black/15">
                {rows.map((row, index) => (
                  <EgoPolarityAnalysisRow key={row.id} row={row} index={index} />
                ))}
              </ol>
            </section>
          </div>
        </ReportInsightBlock>
      </div>
    </>
  );
}