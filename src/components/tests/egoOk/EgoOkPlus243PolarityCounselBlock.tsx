'use client';

import { ReportInsightBlock } from '@/components/tests/egoOk/egoOkReportInsight';
import { PolarityShareRich } from '@/components/tests/egoOk/egoOkPolarityShareRich';
import {
  buildEgogramPolarityCounselFocusRows,
  buildEgogramPolarityRows,
  negativeBandTone,
  type EgogramPolarityRow,
} from '@/lib/egoOkEgogramPolarity';
import type { EgoOkScaleScore } from '@/lib/egoOkScoring';

function CounselFocusScaleCard({ row, rank }: { row: EgogramPolarityRow; rank: number }) {
  const cautionLines = row.cautions.slice(0, 2);
  const remedyLead = row.remedies[0];

  return (
    <li className="rounded-xl border border-white/10 bg-black/20 px-3 py-3 sm:px-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-rose-500/20 text-sm font-bold text-rose-100 ring-1 ring-rose-400/30">
            {rank}
          </span>
          <div className="min-w-0">
            <p className="text-sm font-bold text-slate-100 sm:text-base">
              {row.id}
              <span className="ml-1.5 font-normal text-slate-400">{row.label}</span>
            </p>
            <p className="mt-0.5 text-xs text-slate-400">
              긍정{' '}
              <span className="font-medium text-sky-300/90 tabular-nums">{row.positivePct}%</span>
              <span className="text-slate-600"> · </span>
              <PolarityShareRich pole="부정" pct={row.negativePct} raw={row.negativeRaw} />
            </p>
          </div>
        </div>
        <span
          className={`shrink-0 rounded-md px-2 py-0.5 text-[10px] font-semibold ring-1 sm:text-[11px] ${negativeBandTone(row.band)}`}
        >
          {row.bandLabel}
        </span>
      </div>
      <div className="mt-2.5 space-y-2 text-sm leading-relaxed text-slate-300 sm:text-[15px]">
        <div>
          <p className="text-[11px] font-semibold tracking-wide text-amber-200/90">주의·관심</p>
          <ul className="mt-1 list-inside list-disc text-slate-300">
            {cautionLines.map((line) => (
              <li key={line.slice(0, 48)}>{line}</li>
            ))}
          </ul>
        </div>
        {remedyLead ? (
          <p className="rounded-lg bg-indigo-950/40 px-2.5 py-2 text-slate-200 ring-1 ring-indigo-500/25">
            <span className="text-[11px] font-semibold text-indigo-200/90">상담 포인트</span>
            <span className="text-slate-600"> · </span>
            {remedyLead}
          </p>
        ) : null}
      </div>
    </li>
  );
}

export default function EgoOkPlus243PolarityCounselBlock({ egogram }: { egogram: EgoOkScaleScore[] }) {
  const focusRows = buildEgogramPolarityCounselFocusRows(egogram);
  const allRows = buildEgogramPolarityRows(egogram);
  const calmIds = allRows.filter((row) => row.band === 'within40').map((row) => row.id);

  return (
    <ReportInsightBlock
      tone="fuchsia"
      title={<span className="text-base font-bold tracking-tight sm:text-lg">부정성 분석</span>}
    >
      <p className="mb-3 text-sm leading-relaxed text-slate-400 sm:text-base">
        5지선다 부정 진술 동의 비율 기준으로, 상담에서 <strong className="font-semibold text-slate-200">주의·관심</strong>을
        두어야 할 자아를 부정 %가 높은 순으로 정리했습니다. 상세 %·대책은{' '}
        <span className="text-slate-300">이고그램-부정성</span> 탭에서 이어집니다.
      </p>

      {focusRows.length === 0 ? (
        <p className="rounded-xl border border-emerald-500/25 bg-emerald-950/25 px-3 py-3 text-sm leading-relaxed text-emerald-100/95 sm:px-4 sm:text-base">
          5자아 모두 부정 40% 이하입니다. 부정 진술 동의가 상대적으로 적은 편이므로, 각 자아의 9단계·강점 유지를
          중심으로 상담하시면 됩니다.
        </p>
      ) : (
        <>
          <ol className="space-y-3">
            {focusRows.map((row, index) => (
              <CounselFocusScaleCard key={row.id} row={row} rank={index + 1} />
            ))}
          </ol>
          {calmIds.length > 0 ? (
            <p className="mt-3 text-xs leading-relaxed text-slate-500 sm:text-sm">
              부정 40% 이하(권장):{' '}
              <span className="font-mono font-medium text-slate-400">{calmIds.join(', ')}</span> — 강점·유지 관점으로
              짧게 점검하면 충분합니다.
            </p>
          ) : null}
        </>
      )}
    </ReportInsightBlock>
  );
}