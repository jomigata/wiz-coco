'use client';

import { useMemo, useState } from 'react';
import type { EgoOkReport } from '@/lib/egoOkScoring';
import {
  buildEgoOkTwentyDeck,
  type EgoOkDeckActId,
  type EgoOkDeckPage,
} from '@/lib/egoOkReportTwentyDeck';
import EgoOkReportScrollRegion from '@/components/tests/egoOk/EgoOkReportScrollRegion';

type DeckFilter = 'all' | 'result' | 'report' | 'client' | 'counselor';

const FILTERS: { id: DeckFilter; label: string; hint: string }[] = [
  { id: 'all', label: '전체', hint: '20장 · 4막' },
  { id: 'result', label: '결과집', hint: '점수·표 10장' },
  { id: 'report', label: '보고집', hint: '해석 10장' },
  { id: 'counselor', label: '상담사', hint: '수치·개입' },
  { id: 'client', label: '수검자', hint: '설명·실천' },
];

const ACT_ORDER: EgoOkDeckActId[] = ['trust', 'whole', 'scale', 'life'];

/** 카드 한 장 = 모바일 폭 감각 (PC에서도 동일 최소·최대 폭) */
const DECK_CARD_MAX_W = 'max-w-[22rem]';
/** PC: 남는 가로를 채우며 여러 장 나란히 */
const DECK_PAGE_GRID =
  'grid grid-cols-1 gap-4 sm:grid-cols-[repeat(auto-fill,minmax(min(100%,19.5rem),1fr))] xl:grid-cols-[repeat(auto-fill,minmax(min(100%,20.5rem),1fr))]';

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
    <div className="flex items-center justify-between gap-0.5">
      {Array.from({ length: 9 }, (_, i) => {
        const n = i + 1;
        const active = n === stage;
        const recommended = n >= 4 && n <= 6;
        return (
          <span key={n} className="flex min-w-0 flex-1 flex-col items-center gap-1">
            <span
              className={`h-2 w-2 shrink-0 rounded-full sm:h-2.5 sm:w-2.5 ${
                active ? 'bg-sky-300 ring-2 ring-sky-100' : recommended ? 'bg-sky-500/70' : 'bg-slate-600'
              }`}
            />
            <span className={`text-[9px] tabular-nums sm:text-[10px] ${active ? 'font-bold text-white' : 'text-slate-500'}`}>
              {n}
            </span>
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
      <div className="grid grid-cols-2 gap-2">
        {page.kpis.map((kpi) => (
          <div key={kpi.label} className="min-w-0 rounded-lg bg-black/30 px-2.5 py-2 ring-1 ring-white/10">
            <p className="truncate text-[10px] text-slate-400">{kpi.label}</p>
            <p className="mt-1 truncate text-sm font-black text-sky-200">{kpi.value}</p>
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
        <EgoOkReportScrollRegion
          className="rounded-lg ring-1 ring-white/10"
          scrollClassName="overflow-x-auto"
          axes="horizontal"
        >
          <table className="w-full min-w-[14rem] text-left text-[11px] text-slate-200">
            <thead className="bg-indigo-700/80 text-[10px] text-white">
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
                    <td key={`${cell}-${index}`} className="max-w-[9rem] px-2 py-1.5 align-top leading-snug">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </EgoOkReportScrollRegion>
      ) : null}
    </div>
  );

  const reportBlock = (
    <div className="space-y-3">
      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-violet-300">보고 칸</p>
      <p className="text-sm leading-relaxed text-slate-100">{page.lead}</p>
      <div className="grid grid-cols-1 gap-2">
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
    <article
      className={`mx-auto flex h-full w-full min-w-0 flex-col overflow-hidden rounded-2xl bg-[#070d18] ring-1 ring-white/10 ${DECK_CARD_MAX_W} sm:mx-0 sm:max-w-none`}
    >
      <header
        className={`relative shrink-0 overflow-hidden px-4 py-4 ${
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
        <div className="relative flex flex-col gap-2">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-semibold tracking-[0.16em] text-slate-300">
                {String(page.no).padStart(2, '0')} · {page.actLabel}
              </p>
              <h3 className="mt-0.5 text-base font-black leading-snug text-white">{page.title}</h3>
            </div>
            <div className="flex shrink-0 flex-wrap gap-1">
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ring-1 ${
                  resultFirst
                    ? 'bg-sky-400/15 text-sky-200 ring-sky-300/40'
                    : 'bg-violet-400/15 text-violet-100 ring-violet-300/40'
                }`}
              >
                {kindLabel}
              </span>
              <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold text-slate-200 ring-1 ring-white/15">
                {audienceLabel}
              </span>
            </div>
          </div>
          <p className="text-xs leading-snug text-slate-300">{page.subtitle}</p>
        </div>
      </header>
      <div className="flex flex-1 flex-col gap-4 p-4">
        {resultBlock}
        <div className="border-t border-white/10 pt-4">{reportBlock}</div>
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
    <div className="w-full space-y-4 rounded-2xl bg-[#060910] p-3 text-slate-200 sm:p-4">
      <header className="w-full rounded-xl bg-gradient-to-r from-black via-indigo-950 to-violet-900 px-4 py-4 ring-1 ring-white/10">
        <p className="text-[11px] font-semibold tracking-[0.18em] text-sky-200/80">EGO-OK REPORT DECK</p>
        <h2 className="mt-1 text-lg font-black text-white">20장 결과 · 보고</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-300">
          각 장은 모바일 폭의 카드 형태입니다. PC에서는 가로 공간에 맞춰 카드가 여러 장 나란히 배치되며, 칸마다 자동으로 너비가 늘어납니다.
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

      <div className="space-y-6">
        {ACT_ORDER.map((actId) => {
          const group = visible.filter((page) => page.actId === actId);
          if (group.length === 0) return null;
          return (
            <section key={actId} className="w-full space-y-3">
              <h3 className="text-xs font-bold tracking-wide text-slate-400">{group[0].actLabel}</h3>
              <div className={DECK_PAGE_GRID}>
                {group.map((page) => (
                  <DeckPageCard key={page.id} page={page} />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}