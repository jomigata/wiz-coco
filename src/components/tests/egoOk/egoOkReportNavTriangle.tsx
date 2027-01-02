'use client';

/** 상세 이동·복귀 링크 — 빨간 삼각형 */
export function EgoOkReportNavTriangle({
  direction = 'right',
  className = 'text-red-500',
}: {
  direction?: 'left' | 'right' | 'down';
  className?: string;
}) {
  const path =
    direction === 'down'
      ? 'M0 0 L10 0 L5 8 Z'
      : direction === 'right'
        ? 'M0 0 L8 5 L0 10 Z'
        : 'M8 0 L0 5 L8 10 Z';
  return (
    <svg
      className={`inline-block h-[0.65em] w-[0.65em] shrink-0 align-middle ${className}`}
      viewBox="0 0 8 10"
      fill="currentColor"
      aria-hidden
    >
      <path d={path} />
    </svg>
  );
}