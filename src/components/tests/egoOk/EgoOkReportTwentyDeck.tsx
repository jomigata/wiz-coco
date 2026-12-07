'use client';

import { useMemo, useState } from 'react';
import type { EgoOkReport } from '@/lib/egoOkScoring';
import {
  buildEgoOkTwentyDeck,
  type EgoOkDeckActId,
  type EgoOkDeckPage,
} from '@/lib/egoOkReportTwentyDeck';

type DeckFilter = 'all' | 'result' | 'report' | 'client' | 'counselor';

const FILTERS: { id: DeckFilter; label: string; hint: string }[] = [
  { id: 'all', label: '전체', hint: '20장 · 4막' },
  { id: 'result', label: '결과집', hint: '점수·표 10장' },
  { id: 'report', label: '보고집', hint: '해석 10장' },
  { id: 'counselor', label: '상담사', hint: '수치·개입' },
  { id: 'client', label: '수검자', hint: '설명·실천' },
];

const ACT_ORDER: EgoOkDeckActId[] = ['trust', 'whole', 'scale', 'life'];

function matches(page: EgoOkDeckPage, filter: DeckFilter): boolean {
  if (filter === 'all') return true;
  if (filter === 'result') return page.kind === 'result';
  if (filter === 'report') return page.kind === 'report';
  if (filter === 'client') return page.audience === 'client' || page.audience === 'both';
  return page.audience === 'counselor' || page.audience === 'both';
}

function MiniBars({ bars }: { bars: EgoOkDeckPage['bars'] }) {
  if (bars.length === 0) return null;
  return (
    <div className="flex h-28 items-end gap-2 border-b border-white/15 px-1">
      {bars.map((bar) => (
        <div key={bar.label} className="flex min-w-0 flex-1 flex-col items-center justify-end gap-1">
          <span className="text-[10px] font-bold tabular-nums text-slate-200">{bar.value}</span>
          <div
            className="w-full max-w-[2.5rem] rounded-t-sm bg-sky-400"
            style={{ height: `${Math.max(8, (bar.value / bar.max) * 88)}px` }}
          />
          <span className="truncate text-[10px] font-semibold text-slate-400">{bar.label}</span>
        </div>
      ))}
    </div>
  );
}

function StageDots({ stage }: { stage: number }) {
  return (
    <div className="flex items-center justify-between gap-1">
      {Array.from({ length: 9 }, (_, i) => {
        const n = i + 1;
        const active = n === stage;
        const recommended = n >= 4 && n <= 6;
        return (
          <span key={n} className="flex flex-col items-center gap-1">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                active ? 'bg-sky-300 ring-2 ring-sky-100' : recommended ? 'bg-sky-500/70' : 'bg-slate-600'
              }`}
            />
            <span className={`text-[10px] tabular-nums ${active ? 'font-bold text-white' : 'text-slate-500'}`}>{n}</span>
          </span>
        );
      })}
    </div>
  );
}

function DeckPageCard({ page }: { page: EgoOkDeckPage }) {
  const resultFirst = page.kind === 'result';
  const kindLabel = page.kind === 'result' ? '결과' : '보고';
  const audienceLabel = page.audience === 'client' ? '수검자' : page.audience === 'counselor' ? '상담사' : '공통';

  const resultBlock = (
    <div className="space-y-3">
      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-sky-300">결과 칸</p>
      <div className={`grid gap-2 ${page.kpis.length > 4 ? 'grid-cols-3 sm:grid-cols-5' : 'grid-cols-2 sm:grid-cols-4'}`}>
        {page.kpis.map((kpi) => (
          <div key={kpi.label} className="rounded-lg bg-black/30 px-2.5 py-2 ring-1 ring-white/10">
            <p className="truncate text-[10px] text-slate-400">{kpi.label}</p>
            <p className="mt-1 truncate text-sm font-black text-sky-200 sm:text-base">{kpi.value}</p>
          </div>
        ))}
      </div>
      {page.bars.length > 0 ? <MiniBars bars={page.bars} /> : null}
      {page.stage != null ? (
        <div>
          <p className="mb-2 text-[10px] text-slate-500">243+ 단계 · 4~6 권장</p>
          <StageDots stage={page.stage} />
        </div>
      ) : null}
      {page.tableHead.length > 0 ? (
        <div className="overflow-x-auto rounded-lg ring-1 ring-white/10">
          <table className="w-full min-w-[16rem] text-left text-[12px] text-slate-200">
            <thead className="bg-indigo-700/80 text-[11px] text-white">
              <tr>
                {page.tableHead.map((cell) => (
                  <th key={cell} className="px-2 py-1.5 font-semibold">
                    {cell}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {page.tableRows.map((row) => (
                <tr key={row.join('|')} className="border-t border-white/10">
                  {row.map((cell, index) => (
                    <td key={`${cell}-${index}`} className="max-w-[14rem] px-2 py-1.5 align-top leading-snug">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );

  const reportBlock = (
    <div className="space-y-3">
      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-violet-300">보고 칸</p>
      <p className={`leading-relaxed text-slate-100 ${resultFirst ? 'text-sm' : 'text-base sm:text-[17px]'}`}>{page.lead}</p>
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="rounded-lg bg-black/30 px-3 py-3 ring-1 ring-white/10">
          <p className="text-[11px] font-bold text-sky-300">결과 요약</p>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{page.summary}</p>
        </div>
        <div className="rounded-lg bg-black/30 px-3 py-3 ring-1 ring-white/10">
          <p className="text-[11px] font-bold text-violet-300">시사점</p>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{page.implication}</p>
        </div>
      </div>
    </div>
  );

  return (
    <article className="overflow-hidden rounded-2xl bg-[#070d18] ring-1 ring-white/10">
      <header
        className={`relative overflow-hidden px-4 py-4 sm:px-5 ${
          resultFirst
            ? 'bg-gradient-to-r from-black via-slate-950 to-sky-900'
            : 'bg-gradient-to-r from-black via-indigo-950 to-violet-800'
        }`}
      >
        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-2/5 opacity-40"
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.5) 1px, transparent 1.15px)',
            backgroundSize: '7px 7px',
            maskImage: 'linear-gradient(90deg, transparent, #000 30%)',
          }}
          aria-hidden
        />
        <div className="relative flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.18em] text-slate-300">
              {String(page.no).padStart(2, '0')} · {page.actLabel}
            </p>
            <h3 className="mt-1 text-lg font-black text-white sm:text-xl">{page.title}</h3>
            <p className="mt-1 text-sm text-slate-300">{page.subtitle}</p>
          </div>
          <div className="flex gap-1.5">
            <span
              className={`rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ${
                resultFirst
                  ? 'bg-sky-400/15 text-sky-200 ring-sky-300/40'
                  : 'bg-violet-400/15 text-violet-100 ring-violet-300/40'
              }`}
            >
              {kindLabel}
            </span>
            <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold text-slate-200 ring-1 ring-white/15">
              {audienceLabel}
            </span>
          </div>
        </div>
      </header>
      <div className={`grid gap-5 p-4 sm:p-5 ${resultFirst ? '' : 'lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]'}`}>
        {resultFirst ? (
          <>
            {resultBlock}
            <div className="border-t border-white/10 pt-4">{reportBlock}</div>
          </>
        ) : (
          <>
            <div className="lg:order-2">{reportBlock}</div>
            <div className="lg:order-1">{resultBlock}</div>
          </>
        )}
      </div>
    </article>
  );
}

export default function EgoOkReportTwentyDeck({
  report,
  clientName,
}: {
  report: EgoOkReport;
  clientName?: string;
}) {
  const [filter, setFilter] = useState<DeckFilter>('all');
  const pages = useMemo(() => buildEgoOkTwentyDeck(report, clientName), [report, clientName]);
  const visible = pages.filter((page) => matches(page, filter));

  return (
    <div className="space-y-4 rounded-2xl bg-[#060910] p-3 text-slate-200 sm:p-4">
      <header className="rounded-xl bg-gradient-to-r from-black via-indigo-950 to-violet-900 px-4 py-4 ring-1 ring-white/10">
        <p className="text-[11px] font-semibold tracking-[0.18em] text-sky-200/80">EGO-OK REPORT DECK</p>
        <h2 className="mt-1 text-lg font-black text-white sm:text-xl">20장 결과 · 보고</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-300">
          앞 10장은 결과, 뒤의 해석 10장은 보고입니다. 이고 5척도는 결과 다음 보고가 붙고, 1막 신뢰 → 2막 전체 → 3막 척도 → 4막 생활 순서입니다. 수검자·상담사로 장을 거르며, 모든 장에 결과 칸과 보고 칸이 함께 있습니다.
        </p>
      </header>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((item) => {
          const count = pages.filter((page) => matches(page, item.id)).length;
          const active = filter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={`rounded-full px-3 py-1.5 text-left text-xs ring-1 ${
                active
                  ? 'bg-white text-slate-950 ring-white'
                  : 'bg-white/5 text-slate-200 ring-white/15 hover:bg-white/10'
              }`}
            >
              <span className="font-bold">{item.label}</span>
              <span className={`ml-1.5 ${active ? 'text-slate-600' : 'text-slate-400'}`}>
                {count} · {item.hint}
              </span>
            </button>
          );
        })}
      </div>

      <div className="space-y-5">
        {ACT_ORDER.map((actId) => {
          const group = visible.filter((page) => page.actId === actId);
          if (group.length === 0) return null;
          return (
            <section key={actId} className="space-y-3">
              <h3 className="text-xs font-bold tracking-wide text-slate-400">{group[0].actLabel}</h3>
              {group.map((page) => (
                <DeckPageCard key={page.id} page={page} />
              ))}
            </section>
          );
        })}
      </div>
    </div>
  );
}
