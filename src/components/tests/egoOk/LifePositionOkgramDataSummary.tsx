'use client';

import {
  LIFE_POSITION_POLE_LABEL_NEGATIVE,
  LIFE_POSITION_POLE_LABEL_POSITIVE,
} from '@/lib/egoOkLifePositionChartColors';
import type { LifePositionOkgramDataSummary } from '@/lib/egoOkLifePositionAnalysis';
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
  return (
    <div className="rounded-lg border border-white/10 bg-white/[0.03] p-2.5 ring-1 ring-white/[0.05] sm:p-3">
      <p className={`font-semibold text-slate-200 ${compact ? 'text-xs' : 'text-sm'}`}>
        {block.axisTitle}{' '}
        <span className="font-mono text-[0.9em] font-normal text-slate-500">{block.formula}</span>
      </p>
      <p className={`mt-2 flex flex-wrap items-center gap-1.5 ${body}`}>
        <ScaleScoreChip id={block.positiveScale} score={block.positiveScore} compact={compact} />
        <ScaleScoreChip id={block.negativeScale} score={block.negativeScore} compact={compact} />
      </p>
      <dl className={`mt-2.5 grid gap-1.5 ${body} text-slate-300`}>
        <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
          <dt className="text-slate-400">차이</dt>
          <dd className={`font-semibold tabular-nums ${gapTone}`}>
            {block.signedGap >= 0 ? '+' : ''}
            {block.signedGap}점
          </dd>
        </div>
        <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
          <dt className="text-slate-400">차이 %</dt>
          <dd className="font-semibold tabular-nums text-slate-100">
            {block.gapExplain}
            <span className="ml-1 font-normal text-slate-500">({block.gapDisplay})</span>
          </dd>
        </div>
        <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
          <dt className="text-slate-400">해당 극</dt>
          <dd className="font-medium text-slate-100">
            <LifePositionPoleCompoundLabel
              axis={block.axis}
              positive={block.positive}
            />{' '}
            <span className="text-slate-500">· {block.bandLabel}</span>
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
      <p className={`${compact ? 'text-[11px]' : 'text-xs'} leading-snug text-slate-400`}>
        U+−U− ≥ 0이면 <span className="text-slate-300">타인긍정</span>, I+−I− ≥ 0이면{' '}
        <span className="text-slate-300">자기긍정</span>입니다. 그렇지 않으면 각 축의 부정 극에
        해당합니다. 차이 % = |긍정−부정| ÷ {summary.gapPctBasis} × 100.
      </p>
      <div className={`grid gap-2 ${compact ? '' : 'sm:grid-cols-2'}`}>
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