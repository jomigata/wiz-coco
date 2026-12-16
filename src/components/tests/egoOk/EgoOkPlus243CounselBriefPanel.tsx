'use client';

import type { ReactNode } from 'react';
import type { EgoOkScaleScore } from '@/lib/egoOkScoring';
import {
  buildPlus243CounselBrief,
  counselEnergyExtremeLines,
  type CounselBriefAction,
  type CounselScaleRow,
  type CounselTopic,
} from '@/lib/egoOkPlus243CounselBrief';
import { Plus243KeyText } from '@/components/tests/egoOk/Plus243Display';
import { ReportInsightBlock } from '@/components/tests/egoOk/egoOkReportInsight';
import { egoOkValidityJudgmentAccentClass } from '@/lib/egoOkValidityStatusStyle';

/** 타당도 탭 차트·판정과 동일 계열 (#34d399 · #facc15 · #ef4444) */
function meterCellClass(stage: number, index: number): string {
  if (index >= stage) return 'bg-white/10';
  if (stage <= 3) return 'bg-yellow-400';
  if (stage >= 7) return 'bg-red-400';
  return 'bg-emerald-400';
}

function actionClass(action: CounselBriefAction): string {
  if (action === 'raise-urgent' || action === 'lower-urgent') return egoOkValidityJudgmentAccentClass('invalid');
  if (action === 'raise' || action === 'lower') return egoOkValidityJudgmentAccentClass('caution');
  return egoOkValidityJudgmentAccentClass('normal');
}

function bandClass(bandLabel: string): string {
  if (bandLabel === '권장') return egoOkValidityJudgmentAccentClass('normal');
  if (bandLabel === '부족' || bandLabel === '매우 낮음') return egoOkValidityJudgmentAccentClass('caution');
  if (bandLabel === '과잉') return egoOkValidityJudgmentAccentClass('invalid');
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
      <span
        className={`tabular-nums font-semibold ${egoOkValidityJudgmentAccentClass(
          stage <= 3 ? 'caution' : stage >= 7 ? 'invalid' : 'normal',
        )}`}
      >
        {stage}
      </span>
    </span>
  );
}

function ScaleTable({ rows }: { rows: CounselScaleRow[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-white/10 bg-black/15">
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
              <td className="whitespace-nowrap px-3 py-2 font-semibold text-slate-100">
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

function SummarySideCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="min-h-[7.5rem] rounded-lg border border-white/15 bg-black/25 p-4 sm:min-h-[8rem]">
      <p className="text-[11px] font-semibold tracking-wide text-indigo-200/90">{title}</p>
      <div className="mt-2 text-sm leading-relaxed text-slate-300 sm:text-base">{children}</div>
    </div>
  );
}

function TopicCard({ topic, index }: { topic: CounselTopic; index: number }) {
  const detail = [topic.evidence, topic.counsel].filter(Boolean).join(' ');
  return (
    <li className="flex flex-col gap-2 border-t border-white/10 px-3 py-3 first:border-t-0 sm:flex-row sm:items-start sm:gap-4 sm:px-4">
      <div className="flex min-w-[5.5rem] shrink-0 items-center gap-2 sm:flex-col sm:items-start sm:gap-1">
        <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-emerald-500/25 text-sm font-bold text-emerald-100 ring-1 ring-emerald-400/40">
          {index + 1}
        </span>
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-slate-100 sm:text-base">
          <Plus243KeyText text={topic.title} />
        </p>
        {topic.label ? (
          <p className={`mt-1 text-xs font-semibold tracking-wide sm:text-sm ${egoOkValidityJudgmentAccentClass('caution')}`}>
            <Plus243KeyText text={topic.label} />
          </p>
        ) : null}
        <p className="mt-2 text-sm leading-relaxed text-slate-300 sm:text-base">
          <span className={`font-semibold ${egoOkValidityJudgmentAccentClass('normal')}`}>상담 포인트</span>
          <span className="text-slate-500"> · </span>
          <Plus243KeyText text={detail} />
        </p>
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
  const energyLines = counselEnergyExtremeLines(brief.scales);

  return (
    <div className="space-y-3">
      <ReportInsightBlock
        tone="indigo"
        title={<span className="text-base font-bold tracking-tight sm:text-lg">한눈에 읽는 해석</span>}
      >
        <div className="flex flex-col items-stretch gap-5 lg:flex-row lg:items-start lg:gap-6">
          {chart ? (
            <div className="mx-auto w-full max-w-[16.75rem] shrink-0 lg:mx-0">{chart}</div>
          ) : null}
          <div className="flex min-w-0 flex-1 flex-col gap-3">
            <SummarySideCard title="패턴 한줄 요약">
              <Plus243KeyText text={brief.summary} />
            </SummarySideCard>
            <SummarySideCard title="주력 · 취약 에너지">
              <ul className="space-y-2">
                {energyLines.peak ? (
                  <li>
                    <Plus243KeyText text={energyLines.peak} />
                  </li>
                ) : null}
                {energyLines.weak ? (
                  <li>
                    <Plus243KeyText text={energyLines.weak} />
                  </li>
                ) : null}
                {!energyLines.peak && !energyLines.weak ? (
                  <li className="text-slate-400">다섯 자아 단계가 같아 주력·취약 비교가 어렵습니다.</li>
                ) : null}
              </ul>
            </SummarySideCard>
          </div>
        </div>
      </ReportInsightBlock>

      <ReportInsightBlock
        tone="sky"
        title={<span className="text-base font-bold tracking-tight sm:text-lg">상담에 꼭 필요한 주제</span>}
      >
        <p className="mb-3 text-sm leading-relaxed text-slate-400 sm:text-base">
          검사 결과를 바탕으로, 이번 상담에서 우선 다룰 주제와 대화 내용을 정리했습니다.
        </p>
        <ol className="divide-y divide-white/10 rounded-xl border border-white/10 bg-black/15">
          {brief.topics.map((topic, index) => (
            <TopicCard key={`${topic.title}-${topic.label}`} topic={topic} index={index} />
          ))}
        </ol>
      </ReportInsightBlock>

      <ReportInsightBlock
        tone="emerald"
        title={<span className="text-base font-bold tracking-tight sm:text-lg">9단계 위치</span>}
      >
        <ScaleTable rows={brief.scales} />
      </ReportInsightBlock>

      <ReportInsightBlock
        tone="indigo"
        title={<span className="text-base font-bold tracking-tight sm:text-lg">자아 사이 영향</span>}
      >
        <div className="overflow-x-auto rounded-xl border border-white/10 bg-black/15">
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
                  <td className="whitespace-nowrap px-3 py-2 font-semibold text-slate-100">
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
      </ReportInsightBlock>
    </div>
  );
}
