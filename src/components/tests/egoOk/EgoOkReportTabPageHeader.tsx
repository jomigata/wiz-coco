'use client';

/** 탭 패널 최상단 — KTAA 라벨 + 구분선 + 메인 타이틀 (종합 그래프 탭과 동일) */
export default function EgoOkReportTabPageHeader({ title }: { title: string }) {
  return (
    <header className="border-b border-white/15 pb-3">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-300/90">KTAA</p>
      <h2 className="mt-1 text-lg font-bold tracking-tight text-white sm:text-xl">{title}</h2>
    </header>
  );
}