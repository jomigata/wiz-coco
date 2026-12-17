'use client';

import type { ReactNode } from 'react';
import EgoOkInnerMindOverviewChart from '@/components/tests/egoOk/EgoOkInnerMindOverviewChart';
import { ReportInsightBlock } from '@/components/tests/egoOk/egoOkReportInsight';
import {
  EgoOkScaleOrdinalBadge,
  SCALE_COPY_TEXT,
  ScaleGraphSideCard,
} from '@/components/tests/egoOk/EgoOkReportScaleBreakdownSection';
import {
  buildInnerMindAnalysisRows,
  buildInnerMindOverviewSummary,
  formatInnerMindDiff,
  innerMindBandTone,
  INNER_MIND_ALIGNED_MAX,
  INNER_MIND_NOTABLE_MIN,
  type InnerMindAnalysisRow,
  type InnerMindPair,
} from '@/lib/egoOkInnerMind';

const HERO_CARD_TITLE: Record<string, string> = {
  '한눈 요약': 'text-sky-300',
  '해석 기준': 'text-violet-300',
  '주의 포인트': 'text-rose-300',
};

function InnerMindHeroCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <ScaleGraphSideCard title={title} titleClassName={HERO_CARD_TITLE[title] ?? 'text-slate-300'}>
      {children}
    </ScaleGraphSideCard>
  );
}

function InnerMindAnalysisRow({ row, index }: { row: InnerMindAnalysisRow; index: number }) {
  const needsCare = row.band !== 'aligned';
  const badgeTone = row.band === 'urgent' ? 'priority' : row.band === 'notice' ? 'caution' : 'neutral';

  return (
    <li
      className={`flex items-start gap-2.5 border-t border-white/10 px-3 py-3 first:border-t-0 sm:gap-3 sm:px-4 ${
        row.band === 'urgent' ? 'bg-rose-950/15' : row.band === 'notice' ? 'bg-white/[0.03]' : ''
      }`}
    >
      <EgoOkScaleOrdinalBadge n={index + 1} tone={badgeTone} />
      <div className="min-w-0 flex-1 text-sm leading-relaxed text-slate-300 sm:text-[15px]">
        <p className="text-sm font-semibold text-slate-100 sm:text-base">
          {row.egoShort}
          <span className="ml-1.5 font-normal text-slate-400">{row.egoLabel}</span>
          <span className="mx-1.5 text-slate-600">↔</span>
          <span className="font-mono text-fuchsia-200/95">{row.okShort}</span>
          <span className={`ml-2 text-xs font-semibold ${innerMindBandTone(row.band)}`}>{row.bandLabel}</span>
        </p>
        <p className="mt-1 text-xs text-slate-400 sm:text-sm">
          겉(이고){' '}
          <span className="font-medium tabular-nums text-sky-300/90">{row.egoScore}점</span>
          <span className="text-slate-600"> · </span>
          속(오케이){' '}
          <span className="font-medium tabular-nums text-fuchsia-300/90">{row.okScore}점</span>
          <span className="text-slate-600"> · </span>
          차이{' '}
          <span
            className={`font-semibold tabular-nums ${
              needsCare ? 'text-amber-200/95' : 'text-emerald-300/90'
            }`}
          >
            {formatInnerMindDiff(row.okMinusEgo)}
          </span>
        </p>

        <div className="mt-3 space-y-2.5 rounded-lg border border-white/10 bg-black/20 px-3 py-2.5">
          <div>
            <p className="text-[11px] font-semibold tracking-wide text-emerald-200/90">한 줄 해석</p>
            <p className="mt-1 text-sm leading-relaxed text-slate-300 sm:text-[15px]">{row.summary}</p>
          </div>
          {needsCare ? (
            <>
              <div>
                <p className="text-[11px] font-semibold tracking-wide text-amber-200/90">주의 신호</p>
                <ul className="mt-1 list-inside list-disc text-sm leading-relaxed text-slate-300 sm:text-[15px]">
                  {row.watchSignals.map((line) => (
                    <li key={line.slice(0, 32)}>{line}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-[11px] font-semibold tracking-wide text-indigo-200/90">상담 포인트</p>
                <ul className="mt-1 list-inside list-disc text-sm leading-relaxed text-slate-300 sm:text-[15px]">
                  {row.counselPoints.map((line) => (
                    <li key={line.slice(0, 32)}>{line}</li>
                  ))}
                </ul>
              </div>
            </>
          ) : (
            <p className="text-sm leading-relaxed text-emerald-200/90 sm:text-[15px]">{row.counselPoints[0]}</p>
          )}
        </div>
      </div>
    </li>
  );
}

export default function EgoOkInnerMindPanel({ pairs }: { pairs: InnerMindPair[] }) {
  const rows = buildInnerMindAnalysisRows(pairs);
  const overview = buildInnerMindOverviewSummary(rows);
  const alertRows = rows.filter((row) => row.band !== 'aligned');
  const peak = [...rows].sort((a, b) => b.absGap - a.absGap)[0];

  return (
    <>
      <div className="mx-auto w-full max-w-[753px]">
        <ReportInsightBlock tone="indigo" compact>
          <div className="flex w-full flex-col items-stretch gap-4 lg:flex-row lg:items-center lg:gap-4">
            <div className="mx-auto flex w-[16.75rem] max-w-full shrink-0 flex-col items-stretch gap-2 lg:mx-0 lg:shrink-0">
              <EgoOkInnerMindOverviewChart rows={rows} />
            </div>
            <div className="flex min-w-0 w-full flex-1 flex-col gap-2.5">
              <InnerMindHeroCard title="한눈 요약">
                <p>{overview}</p>
              </InnerMindHeroCard>
              <InnerMindHeroCard title="해석 기준">
                <p>
                  같은 축에서 |속−겉|이 {INNER_MIND_ALIGNED_MAX}점 이하면 동일 수준으로 봅니다.{' '}
                  {INNER_MIND_NOTABLE_MIN}점부터 차이 주의, 6점 이상은 강한 불일치로 우선 상담합니다.
                </p>
              </InnerMindHeroCard>
              {alertRows.length > 0 && peak ? (
                <InnerMindHeroCard title="주의 포인트">
                  <p>
                    차이 {INNER_MIND_NOTABLE_MIN}점 이상 {alertRows.length}쌍 · 가장 큼 {peak.egoShort}↔
                    {peak.okShort} ({formatInnerMindDiff(peak.okMinusEgo)})
                  </p>
                </InnerMindHeroCard>
              ) : (
                <InnerMindHeroCard title="주의 포인트">
                  <p>네 쌍 모두 동일 수준입니다. 겉·속 균형 유지를 중심으로 보면 됩니다.</p>
                </InnerMindHeroCard>
              )}
            </div>
          </div>
        </ReportInsightBlock>
      </div>

      <div className="mx-auto mt-4 w-full max-w-[753px]">
        <ReportInsightBlock tone="sky" className="overflow-hidden">
          <section className="space-y-3">
            <p className={`mb-2 font-semibold text-slate-100 ${SCALE_COPY_TEXT}`}>쌍별 속마음 분석</p>
            <ol className="divide-y divide-white/10 rounded-xl border border-white/10 bg-black/15">
              {rows.map((row, index) => (
                <InnerMindAnalysisRow key={row.egoId} row={row} index={index} />
              ))}
            </ol>
          </section>
        </ReportInsightBlock>
      </div>
    </>
  );
}