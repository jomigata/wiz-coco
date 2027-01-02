'use client';

import type { ReactNode } from 'react';

/** 탭 패널 최상단 — 번호 없음 · 입체 사각 프레임 타이틀 */
export default function EgoOkReportTabPageHeader({
  title,
  compact = false,
  titleTrailing,
}: {
  title: string;
  compact?: boolean;
  titleTrailing?: ReactNode;
}) {
  return (
    <header className={compact ? 'pb-0.5' : 'pb-1'} data-ego-ok-tab-page-header>
      <div
        className={`relative overflow-hidden rounded-xl border border-white/[0.14] bg-gradient-to-b from-slate-400/10 via-slate-900/40 to-slate-950/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.14),inset_0_-1px_0_rgba(0,0,0,0.35),0_8px_28px_rgba(0,0,0,0.4)] ring-1 ring-white/[0.06] ${compact ? 'px-3 py-2' : 'px-4 py-3'}`}
        role="presentation"
      >
        <div
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.07)_0%,transparent_42%,transparent_58%,rgba(0,0,0,0.12)_100%)]"
          aria-hidden
        />
        <div className="relative flex items-center justify-center">
          <h2 className="text-center text-base font-bold tracking-wide text-white/95 [text-shadow:0_1px_2px_rgba(0,0,0,0.45)] sm:text-lg">
            {title}
          </h2>
          {titleTrailing ? (
            <div className={`absolute top-1/2 -translate-y-1/2 ${compact ? 'right-1.5' : 'right-2'}`}>
              {titleTrailing}
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}