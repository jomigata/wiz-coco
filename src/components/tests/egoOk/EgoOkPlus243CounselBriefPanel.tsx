'use client';

import type { ReactNode } from 'react';
import type { EgoOkScaleScore } from '@/lib/egoOkScoring';
import {
  buildPlus243CounselBrief,
  type CounselBriefAction,
  type CounselScaleRow,
  type CounselTopic,
} from '@/lib/egoOkPlus243CounselBrief';
import { Plus243KeyText } from '@/components/tests/egoOk/Plus243Display';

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

function bandClass(bandLabel: string): string {
  if (bandLabel === '권장') return 'text-emerald-300';
  if (bandLabel === '부족' || bandLabel === '매우 낮음') return 'text-sky-300';
  if (bandLabel === '과잉') return 'text-amber-300';
  return 'text-slate-200';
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
            <th className="px-3 py-2">쉽게 읽기</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={row.id} className={index % 2 === 0 ? 'bg-black/20' : 'bg-white/[0.04]'}>
              <td className="whitespace-nowrap px-3 py-2 font-semibold text-sky-200">
                {row.id}
                <span className="ml-1 font-normal text-slate-400">{row.name}</span>
              </td>
              <td className="px-3 py-2">
                <StageMeter stage={row.stage} />
              </td>
              <td className={`whitespace-nowrap px-3 py-2 font-semibold ${bandClass(row.bandLabel)}`}>
                {row.bandLabel}
              </td>
              <td className={`whitespace-nowrap px-3 py-2 font-semibold ${actionClass(row.action)}`}>
                <Plus243KeyText text={row.actionLabel} />
              </td>
              <td className="px-3 py-2 leading-relaxed">
                <Plus243KeyText text={row.focus} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TopicCard({ topic, index }: { topic: CounselTopic; index: number }) {
  return (
    <li className="rounded-xl border border-white/15 bg-slate-950/40 px-3 py-3 sm:px-4">
      <p className="text-sm font-semibold text-slate-100 sm:text-base">
        <span className="mr-2 tabular-nums text-amber-200">{index + 1}</span>
        <Plus243KeyText text={topic.title} />
      </p>
      {topic.label ? (
        <p className="mt-1 text-xs font-semibold tracking-wide sm:text-sm">
          <Plus243KeyText text={topic.label} />
        </p>
      ) : null}
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <div className="rounded-lg border border-sky-400/20 bg-sky-950/30 px-3 py-2.5">
          <p className="text-[11px] font-semibold tracking-wide text-sky-300/90">검사가 말하는 점</p>
          <p className="mt-1 text-sm leading-relaxed text-slate-100 sm:text-[15px]">
            <Plus243KeyText text={topic.evidence} />
          </p>
        </div>
        <div className="rounded-lg border border-amber-400/20 bg-amber-950/25 px-3 py-2.5">
          <p className="text-[11px] font-semibold tracking-wide text-amber-300/90">상담에서 다룰 내용</p>
          <p className="mt-1 text-sm leading-relaxed text-slate-100 sm:text-[15px]">
            <Plus243KeyText text={topic.counsel} />
          </p>
        </div>
      </div>
    </li>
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
    <div className="mt-3 space-y-5">
      <div className="flex flex-col items-start gap-4 lg:flex-row">
        {chart}
        <div className="min-w-0 flex-1 space-y-2">
          <h4 className="text-sm font-semibold text-amber-100 sm:text-base">한눈에 읽는 해석</h4>
          <p className="rounded-xl border border-white/15 bg-slate-950/40 px-3 py-3 text-sm leading-relaxed text-slate-100 sm:text-base">
            <Plus243KeyText text={brief.summary} />
          </p>
        </div>
      </div>

      <section>
        <h4 className="mb-2 text-sm font-semibold text-sky-100 sm:text-base">상담에 꼭 필요한 주제</h4>
        <p className="mb-3 text-xs leading-relaxed text-slate-400 sm:text-sm">
          검사 결과를 바탕으로, 이번 상담에서 우선 다룰 주제와 대화 내용을 정리했습니다.
        </p>
        <ol className="space-y-3">
          {brief.topics.map((topic, index) => (
            <TopicCard key={`${topic.title}-${topic.label}`} topic={topic} index={index} />
          ))}
        </ol>
      </section>

      <section>
        <h4 className="mb-2 text-sm font-semibold text-emerald-200 sm:text-base">9단계 위치</h4>
        <ScaleTable rows={brief.scales} />
      </section>

      <section>
        <h4 className="mb-2 text-sm font-semibold text-violet-200 sm:text-base">자아 사이 영향</h4>
        <div className="overflow-x-auto rounded-xl border border-white/15">
          <table className="w-full min-w-[36rem] border-collapse text-left text-sm text-slate-200">
            <thead>
              <tr className="bg-white/[0.06] text-xs font-semibold tracking-wide text-slate-300">
                <th className="px-3 py-2">관계</th>
                <th className="px-3 py-2">현재 단계</th>
                <th className="px-3 py-2">쉽게 읽기</th>
                <th className="px-3 py-2">상담</th>
              </tr>
            </thead>
            <tbody>
              {brief.pairs.map((row, index) => (
                <tr key={row.id} className={index % 2 === 0 ? 'bg-black/20' : 'bg-white/[0.04]'}>
                  <td className="whitespace-nowrap px-3 py-2 font-semibold text-sky-200">
                    <Plus243KeyText text={row.title} />
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 tabular-nums">
                    <Plus243KeyText text={row.stages} />
                  </td>
                  <td className="px-3 py-2 leading-relaxed">
                    <Plus243KeyText text={row.influence} />
                  </td>
                  <td className="px-3 py-2 font-medium leading-relaxed">
                    <Plus243KeyText text={row.counsel} />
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
