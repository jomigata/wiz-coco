'use client';

import {
  LIFE_POSITION_POLE_LABEL_NEGATIVE,
  LIFE_POSITION_POLE_LABEL_POSITIVE,
} from '@/lib/egoOkLifePositionChartColors';
import type { LifePositionOkgramDataSummary } from '@/lib/egoOkLifePositionAnalysis';
import { lifePositionBandTone } from '@/lib/egoOkLifePositionAnalysis';
import { LifePositionPoleCompoundLabel } from '@/components/tests/egoOk/LifePositionPoleLabelText';

function ScaleScoreChip({
  id,
  score,
  compact,
}: {
  id: string;
  score: number;
  compact?: boolean;
}) {
  const positive = id === 'U+' || id === 'I+';
  const tone = positive ? LIFE_POSITION_POLE_LABEL_POSITIVE : LIFE_POSITION_POLE_LABEL_NEGATIVE;
  const size = compact ? 'text-xs' : 'text-sm';
  return (
    <span
      className={`inline-flex items-baseline gap-1 rounded-md border border-white/10 bg-white/[0.04] px-2 py-1 ring-1 ring-white/[0.06] ${size}`}
    >
      <span className="font-mono font-semibold" style={{ color: tone }}>
        {id}
      </span>
      <span className="font-semibold tabular-nums text-slate-100">{score}점</span>
    </span>
  );
}

function AxisSummaryBlock({
  block,
  compact,
}: {
  block: LifePositionOkgramDataSummary['other'];
  compact?: boolean;
}) {
  const gapTone = block.positive ? 'text-emerald-300' : 'text-rose-300';
  const body = compact ? 'text-xs leading-relaxed' : 'text-sm leading-relaxed';
  const poleSize = compact ? 'text-sm sm:text-base' : 'text-base sm:text-[1.05rem]';
  const bandTone = lifePositionBandTone(block.band);

  return (
    <div className="min-w-0 rounded-lg border border-white/10 bg-white/[0.03] p-2.5 ring-1 ring-white/[0.05] sm:p-3">
      <p className={`font-semibold text-slate-200 ${compact ? 'text-xs' : 'text-sm'}`}>
        {block.axisTitle}{' '}
        <span className="font-mono text-[0.9em] font-normal text-slate-500">{block.formula}</span>
      </p>
      <div className={`mt-2 flex w-full flex-wrap items-center justify-between gap-x-2 gap-y-1.5 ${body}`}>
        <p className="flex min-w-0 flex-wrap items-center gap-1.5">
          <ScaleScoreChip id={block.positiveScale} score={block.positiveScore} compact={compact} />
          <ScaleScoreChip id={block.negativeScale} score={block.negativeScore} compact={compact} />
        </p>
        <p className="ml-auto flex shrink-0 flex-wrap items-baseline justify-end gap-x-1.5 text-slate-300">
          <span className="text-slate-400">차이 · %</span>
          <span className={`font-semibold tabular-nums ${gapTone}`}>
            {block.signedGap >= 0 ? '+' : ''}
            {block.signedGap}점
            <span className="mx-1 font-normal text-slate-500">·</span>
            {block.gapDisplay}
          </span>
        </p>
      </div>
      <dl className={`mt-2.5 grid gap-2 ${body} text-slate-300`}>
        <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-x-2">
          <dt className="shrink-0 text-slate-400">인생태도</dt>
          <dd className="min-w-0 text-right sm:max-w-[min(100%,14rem)]">
            <span className={`inline-block font-semibold leading-snug text-slate-50 ${poleSize}`}>
              <LifePositionPoleCompoundLabel axis={block.axis} positive={block.positive} />
            </span>
            <span
              className={`mt-1.5 inline-block max-w-full rounded-md border border-white/10 bg-white/[0.05] px-2 py-0.5 text-left text-[0.9em] font-medium leading-snug ${bandTone} sm:mt-1`}
            >
              {block.bandLabel}
            </span>
          </dd>
        </div>
      </dl>
    </div>
  );
}

export function LifePositionOkgramDataSummaryCard({
  summary,
  compact = false,
}: {
  summary: LifePositionOkgramDataSummary;
  compact?: boolean;
}) {
  const foot = compact ? 'text-[10px]' : 'text-[11px]';
  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 gap-2">
        <AxisSummaryBlock block={summary.other} compact={compact} />
        <AxisSummaryBlock block={summary.self} compact={compact} />
      </div>
      <p className={`${foot} leading-snug text-slate-500`}>
        원점수 U− {summary.scaleScores.find((s) => s.id === 'U−')!.score} · U+{' '}
        {summary.scaleScores.find((s) => s.id === 'U+')!.score} · I+{' '}
        {summary.scaleScores.find((s) => s.id === 'I+')!.score} · I−{' '}
        {summary.scaleScores.find((s) => s.id === 'I−')!.score}
      </p>
    </div>
  );
}