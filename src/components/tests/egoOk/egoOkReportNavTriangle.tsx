'use client';

/** 상세 이동·복귀·펼침 — 빨간 삼각형 (sizeClass 기본은 링크용, 펼침은 1em 권장) */
export function EgoOkReportNavTriangle({
  direction = 'right',
  className = 'text-red-500',
  sizeClass = 'h-[0.65em] w-[0.65em]',
}: {
  direction?: 'left' | 'right' | 'up' | 'down';
  className?: string;
  sizeClass?: string;
}) {
  const path =
    direction === 'right'
      ? 'M0 0 L8 5 L0 10 Z'
      : direction === 'left'
        ? 'M8 0 L0 5 L8 10 Z'
        : direction === 'down'
          ? 'M0 2 L8 2 L4 10 Z'
          : 'M0 8 L8 8 L4 0 Z';
  return (
    <svg
      className={`inline-block shrink-0 align-middle ${sizeClass} ${className}`}
      viewBox="0 0 8 10"
      fill="currentColor"
      aria-hidden
    >
      <path d={path} />
    </svg>
  );
}