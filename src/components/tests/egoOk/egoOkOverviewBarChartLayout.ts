/** 16.75rem 밝은 카드 — CP 라벨 | 막대 | % 열 (부정성·속마음 공통) */
export const OVERVIEW_BAR_CHART_ROW_CLASS =
  'grid grid-cols-[2.25rem_1fr_2.5rem] items-center gap-x-2 gap-y-2.5';

/** 막대 트랙 안에서만 기준선·% 라벨 (0~100) */
export function overviewBarTrackRefStyle(percentOnTrack: number): { lineLeft: string; labelLeft: string } {
  const ratio = Math.min(100, Math.max(0, percentOnTrack)) / 100;
  const left = `calc(2.25rem + 0.5rem + (100% - 2.25rem - 2.5rem - 1rem) * ${ratio})`;
  return { lineLeft: left, labelLeft: left };
}