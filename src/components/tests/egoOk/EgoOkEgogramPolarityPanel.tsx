'use client';

import EgoOkLikertMethodologyPanel from '@/components/tests/egoOk/EgoOkLikertMethodologyPanel';
import { ReportInsightBlock } from '@/components/tests/egoOk/egoOkReportInsight';
import { PolarityShareRich } from '@/components/tests/egoOk/egoOkPolarityShareRich';
import {
  buildEgogramPolarityCounselFocusRows,
  buildEgogramPolarityOverviewSummary,
  buildEgogramPolarityRows,
  negativeBandTone,
  polarityRowCounselSnippet,
  type EgogramPolarityRow,
} from '@/lib/egoOkEgogramPolarity';
import type { EgoOkScaleScore } from '@/lib/egoOkScoring';

function PolarityMiniBar({ row }: { row: EgogramPolarityRow }) {
  return (
    <div className="flex h-2.5 min-w-[5rem] flex-1 overflow-hidden rounded-full bg-slate-800/80 ring-1 ring-white/10">
      <div className="h-full bg-sky-500/90" style={{ width: `${row.positivePct}%` }} title={`긍정 ${row.positivePct}%`} />
      <div
        className="h-full bg-rose-500/90"
        style={{ width: `${row.negativePct}%` }}
        title={`부정 ${row.negativePct}%`}
      />
    </div>
  );
}

function PolarityShareTable({ rows }: { rows: EgogramPolarityRow[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-white/10 bg-black/15">
      <table className="w-full min-w-[36rem] border-collapse text-left text-sm text-slate-200">
        <thead>
          <tr className="bg-white/[0.06] text-xs font-semibold tracking-wide text-slate-300">
            <th className="px-3 py-2">자아</th>
            <th className="px-3 py-2">긍정</th>
            <th className="px-3 py-2">부정</th>
            <th className="px-3 py-2">구간</th>
            <th className="min-w-[8rem] px-3 py-2">비율</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={row.id} className={index % 2 === 0 ? 'bg-black/20' : 'bg-white/[0.04]'}>
              <td className="whitespace-nowrap px-3 py-2 font-semibold text-slate-100">
                {row.id}
                <span className="ml-1 font-normal text-slate-400">{row.label}</span>
              </td>
              <td className="whitespace-nowrap px-3 py-2 tabular-nums">
                <PolarityShareRich pole="긍정" pct={row.positivePct} raw={row.positiveRaw} />
              </td>
              <td className="whitespace-nowrap px-3 py-2 tabular-nums">
                <PolarityShareRich pole="부정" pct={row.negativePct} raw={row.negativeRaw} />
              </td>
              <td className={`px-3 py-2 text-xs font-semibold ${negativeBandTone(row.band)}`}>{row.bandLabel}</td>
              <td className="px-3 py-2">
                <PolarityMiniBar row={row} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CounselFocusRow({ row, index }: { row: EgogramPolarityRow; index: number }) {
  const priority = ['51-55', '56-60', 'over60'].includes(row.band);
  const numberClass = priority
    ? 'bg-rose-500/20 text-rose-50 ring-rose-400/35'
    : 'bg-white/10 text-slate-100 ring-white/15';

  return (
    <li
      className={`flex flex-col gap-2 border-t border-white/10 px-3 py-3 first:border-t-0 sm:flex-row sm:items-start sm:gap-4 sm:px-4 ${
        priority ? 'bg-rose-950/15' : ''
      }`}
    >
      <div className="flex min-w-[5.5rem] shrink-0 items-center gap-2 sm:flex-col sm:items-start sm:gap-1">
        <span
          className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-sm font-bold ring-1 ${numberClass}`}
        >
          {index + 1}
        </span>
      </div>
      <div className="min-w-0 flex-1">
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
        <p className="mt-2 text-sm leading-relaxed text-slate-300 sm:text-[15px]">{polarityRowCounselSnippet(row)}</p>
        {row.remedies[0] ? (
          <p className="mt-2 text-sm leading-relaxed text-slate-400 sm:text-[15px]">
            <span className="text-[11px] font-semibold tracking-wide text-indigo-300/90">상담 포인트</span>
            <span className="text-slate-600"> · </span>
            {row.remedies[0]}
          </p>
        ) : null}
      </div>
    </li>
  );
}

function PolarityDetailRow({ row, index }: { row: EgogramPolarityRow; index: number }) {
  const needsCare = row.band !== 'within40';

  return (
    <li
      className={`flex flex-col gap-2 border-t border-white/10 px-3 py-3 first:border-t-0 sm:flex-row sm:items-start sm:gap-4 sm:px-4 ${
        needsCare ? 'bg-white/[0.03]' : ''
      }`}
    >
      <div className="flex min-w-[5.5rem] shrink-0 items-center gap-2 sm:flex-col sm:items-start sm:gap-1">
        <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-white/10 text-sm font-bold text-slate-100 ring-1 ring-white/15">
          {index + 1}
        </span>
      </div>
      <div className="min-w-0 flex-1 text-sm leading-relaxed text-slate-300 sm:text-[15px]">
        <p className="text-sm font-semibold text-slate-100 sm:text-base">
          {row.id} · {row.label}
        </p>
        <p className="mt-1 text-xs text-slate-400">{row.scaleLikertContext}</p>
        <p className="mt-2 text-sky-200/90">{row.positivePctExplain}</p>
        {row.band !== 'within40' ? <p className="mt-1 text-amber-200/80">{row.negativePctExplain}</p> : null}
        <p className="mt-2 font-semibold text-emerald-200/90">긍정 기능</p>
        <ul className="mt-1 list-inside list-disc text-slate-300">
          {row.strengths.map((line) => (
            <li key={line.slice(0, 24)}>{line}</li>
          ))}
        </ul>
        {row.band === 'within40' ? (
          <p className="mt-2 text-emerald-200/90">{row.cautions[0]}</p>
        ) : (
          <>
            <p className="mt-2 font-semibold text-amber-200/90">주의 신호</p>
            <ul className="mt-1 list-inside list-disc text-slate-300">
              {row.cautions
                .filter((line) => !/^부정 \d+%/.test(line) && !line.includes('5지선다'))
                .map((line) => (
                  <li key={line.slice(0, 24)}>{line}</li>
                ))}
            </ul>
            <p className="mt-2 font-semibold text-indigo-200/90">대책</p>
            <ul className="mt-1 list-inside list-disc text-slate-300">
              {row.remedies.map((line) => (
                <li key={line.slice(0, 24)}>{line}</li>
              ))}
            </ul>
          </>
        )}
      </div>
    </li>
  );
}

export default function EgoOkEgogramPolarityPanel({ egogram }: { egogram: EgoOkScaleScore[] }) {
  const rows = buildEgogramPolarityRows(egogram);
  const focusRows = buildEgogramPolarityCounselFocusRows(egogram);
  const overview = buildEgogramPolarityOverviewSummary(egogram);
  const calmIds = rows.filter((row) => row.band === 'within40').map((row) => row.id);

  return (
    <div className="space-y-3">
      <EgoOkLikertMethodologyPanel compact />

      <ReportInsightBlock
        tone="indigo"
        title={<span className="text-base font-bold tracking-tight sm:text-lg">한눈에 읽는 부정성</span>}
      >
        <p className="text-sm leading-relaxed text-slate-200 sm:text-base">{overview}</p>
        <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
          %는 5지선다 동의 점수 합의 비율입니다. <strong className="font-semibold text-slate-200">부정 40% 이하</strong>
          가 권장이며, 41%부터 구간별 주의·대책 강도가 높아집니다.
        </p>
      </ReportInsightBlock>

      <ReportInsightBlock
        tone="sky"
        title={<span className="text-base font-bold tracking-tight sm:text-lg">긍정·부정 비율</span>}
      >
        <PolarityShareTable rows={rows} />
        <div className="mt-3 flex gap-4 text-[10px] text-slate-500">
          <span className="flex items-center gap-1">
            <span className="inline-block h-2 w-3 rounded bg-sky-400" /> 긍정
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-2 w-3 rounded bg-rose-500" /> 부정
          </span>
        </div>
      </ReportInsightBlock>

      <ReportInsightBlock
        tone="fuchsia"
        title={<span className="text-base font-bold tracking-tight sm:text-lg">상담 시 주의·관심 자아</span>}
      >
        {focusRows.length === 0 ? (
          <p className="rounded-xl border border-emerald-500/25 bg-emerald-950/25 px-3 py-3 text-sm leading-relaxed text-emerald-100/95 sm:px-4 sm:text-base">
            5자아 모두 부정 40% 이하입니다. 부정 진술 동의가 상대적으로 적어, 9단계·강점 유지 중심으로 상담하면 됩니다.
          </p>
        ) : (
          <>
            <p className="mb-3 text-sm leading-relaxed text-slate-400 sm:text-base">
              부정 41% 이상인 자아만, 부정 %가 높은 순으로 정리했습니다.
              {calmIds.length > 0 ? (
                <>
                  {' '}
                  권장 구간({calmIds.join(', ')})은 하단 5자아 상세에서 짧게 확인하면 됩니다.
                </>
              ) : null}
            </p>
            <ol className="divide-y divide-white/10 rounded-xl border border-white/10 bg-black/15">
              {focusRows.map((row, index) => (
                <CounselFocusRow key={row.id} row={row} index={index} />
              ))}
            </ol>
          </>
        )}
      </ReportInsightBlock>

      <ReportInsightBlock
        tone="emerald"
        title={<span className="text-base font-bold tracking-tight sm:text-lg">5자아 상세 해석</span>}
      >
        <p className="mb-3 text-sm leading-relaxed text-slate-400 sm:text-base">
          긍정 기능·주의·대책을 CP → AC 순으로 정리했습니다. 종합 해석의 9단계와 함께 보면 상담 그림이 완성됩니다.
        </p>
        <ol className="divide-y divide-white/10 rounded-xl border border-white/10 bg-black/15">
          {rows.map((row, index) => (
            <PolarityDetailRow key={row.id} row={row} index={index} />
          ))}
        </ol>
      </ReportInsightBlock>
    </div>
  );
}