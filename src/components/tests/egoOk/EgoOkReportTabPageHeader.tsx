'use client';

import { formatEgoOkSectionTitle } from '@/components/tests/egoOk/egoOkReportTabNav';

/** 탭 패널 최상단 — 번호(1~) + 타이틀 + 구분선 (요약·20장은 번호 없음) */
export default function EgoOkReportTabPageHeader({
  title,
  sectionNo,
}: {
  title: string;
  sectionNo?: number;
}) {
  return (
    <header className="border-b border-white/15 pb-3">
      <h2 className="text-lg font-bold tracking-tight text-white sm:text-xl">
        {formatEgoOkSectionTitle(sectionNo, title)}
      </h2>
    </header>
  );
}