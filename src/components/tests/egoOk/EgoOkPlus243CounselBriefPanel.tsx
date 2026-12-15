'use client';

import type { ReactNode } from 'react';
import type { EgoOkScaleScore } from '@/lib/egoOkScoring';
import {
  buildPlus243CounselBrief,
  type CounselBriefAction,
  type CounselScaleRow,
} from '@/lib/egoOkPlus243CounselBrief';

function meterCellClass(stage: number, index: number): string {
  if (index >= stage) return 'bg-white/10';
  if (stage <= 3) return 'bg-sky-400';
  if (stage >= 7) return 'bg-amber-400';
  return 'bg-emerald-400';
}

function actionClass(action: CounselBriefAction): string {
  if (action === 'raise-urgent' || action === 'raise') return 'text-sky-200';
  if (action === 'lower' || action === 'lower-urgent') return 'text-amber-200';
  return 'text-emerald-200';
}

function StageMeter({ stage }: { stage: number }) {
  return (
    <span className="inline-flex items-center gap-1" aria-label={`${stage}단계`}>
      <span className="inline-flex gap-0.5" aria-hidden>
        {Array.from({ length: 9 }, (_, index) => (
          <span key={index} className={`h-3 w-1.5 rounded-sm ${meterCellClass(stage, index)}`} />
        ))}
      </span>
      <span className="tabular-nums font-semibold text-amber-200">{stage}</span>
    </span>
  );
}

function ScaleTable({ rows }: { rows: CounselScaleRow[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-white/15">
      <table className="w-full min-w-[36rem] border-collapse text-left text-sm text-slate-200">
        <thead>
          <tr className="bg-white/[0.06] text-xs font-semibold tracking-wide text-slate-300">
            <th className="px-3 py-2">자아</th>
            <th className="px-3 py-2">9단계</th>
            <th className="px-3 py-2">구간</th>
            <th className="px-3 py-2">이번 상담</th>
            <th className="px-3 py-2">짚을 점</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={row.id} className={index % 2 === 0 ? 'bg-black/20' : 'bg-white/[0.04]'}>
              <td className="whitespace-nowrap px-3 py-2 font-semibold text-white">
                {row.id}
                <span className="ml-1 font-normal text-slate-400">{row.name}</span>
              </td>
              <td className="px-3 py-2">
                <StageMeter stage={row.stage} />
              </td>
              <td className="whitespace-nowrap px-3 py-2">{row.bandLabel}</td>
              <td className={`whitespace-nowrap px-3 py-2 font-semibold ${actionClass(row.action)}`}>
                {row.actionLabel}
              </td>
              <td className="px-3 py-2 leading-relaxed">{row.focus}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function EgoOkPlus243CounselBriefPanel({
  egogram,
  chart,
}: {
  egogram: EgoOkScaleScore[];
  chart?: ReactNode;
}) {
  const brief = buildPlus243CounselBrief(egogram);

  return (
    <div className="mt-3 space-y-4">
      <div className="flex flex-col items-start gap-4 lg:flex-row">
        {chart}
        <div className="min-w-0 flex-1 space-y-2">
          <h4 className="text-sm font-semibold text-amber-100 sm:text-base">이번 상담에서 짚을 사항</h4>
          <ol className="space-y-2">
            {brief.musts.map((item, index) => (
              <li key={item.title} className="rounded-xl border border-white/15 bg-slate-950/40 px-3 py-2.5">
                <p className="text-sm font-semibold text-sky-200 sm:text-base">
                  <span className="mr-2 tabular-nums text-amber-200">{index + 1}</span>
                  {item.title}
                </p>
                <div className="mt-2 space-y-2.5">
                  {item.lines.map((line) => (
                    <div key={`${item.title}-${line.label}-${line.text}`}>
                      {line.label ? (
                        <p className="text-sm font-semibold text-amber-200 sm:text-base">{line.label}</p>
                      ) : null}
                      <p className={`text-sm leading-relaxed text-slate-200 sm:text-base ${line.label ? 'mt-0.5' : ''}`}>
                        {line.text}
                      </p>
                    </div>
                  ))}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <section>
        <h4 className="mb-2 text-sm font-semibold text-emerald-200 sm:text-base">9단계 위치</h4>
        <ScaleTable rows={brief.scales} />
      </section>

      <section>
        <h4 className="mb-2 text-sm font-semibold text-violet-200 sm:text-base">상호 영향</h4>
        <div className="overflow-x-auto rounded-xl border border-white/15">
          <table className="w-full min-w-[36rem] border-collapse text-left text-sm text-slate-200">
            <thead>
              <tr className="bg-white/[0.06] text-xs font-semibold tracking-wide text-slate-300">
                <th className="px-3 py-2">관계</th>
                <th className="px-3 py-2">현재 단계</th>
                <th className="px-3 py-2">영향</th>
                <th className="px-3 py-2">상담</th>
              </tr>
            </thead>
            <tbody>
              {brief.pairs.map((row, index) => (
                <tr key={row.id} className={index % 2 === 0 ? 'bg-black/20' : 'bg-white/[0.04]'}>
                  <td className="whitespace-nowrap px-3 py-2 font-semibold text-white">{row.title}</td>
                  <td className="whitespace-nowrap px-3 py-2 tabular-nums text-amber-200">{row.stages}</td>
                  <td className="px-3 py-2 leading-relaxed">{row.influence}</td>
                  <td className={`px-3 py-2 font-medium leading-relaxed ${row.attention ? 'text-sky-200' : 'text-emerald-200'}`}>
                    {row.counsel}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
