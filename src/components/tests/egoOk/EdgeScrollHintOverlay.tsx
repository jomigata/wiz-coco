'use client';

import type { EdgeScrollHintState } from '@/lib/useMouseEdgeAutoScroll';

type Side = 'top' | 'right' | 'bottom' | 'left';

const NUDGE_CLASS: Record<Side, string> = {
  left: 'counselor-scroll-hint-nudge-left',
  right: 'counselor-scroll-hint-nudge-right',
  top: 'counselor-scroll-hint-nudge-up',
  bottom: 'counselor-scroll-hint-nudge-down',
};

const CHEVRON_PATH: Record<Side, string> = {
  top: 'M7 15 L12 9 L17 15',
  bottom: 'M7 9 L12 15 L17 9',
  left: 'M15 7 L9 12 L15 17',
  right: 'M9 7 L15 12 L9 17',
};

/** 엣지 힌트 원형·체브론 — 기존 대비 2/3 */
const HINT_BTN_SIZE =
  'h-[calc(3.5rem*2/3)] w-[calc(3.5rem*2/3)] sm:h-[calc(4rem*2/3)] sm:w-[calc(4rem*2/3)]';
const CHEVRON_SIZE =
  'h-[calc(2.5rem*2/3)] w-[calc(2.5rem*2/3)] sm:h-[calc(2.75rem*2/3)] sm:w-[calc(2.75rem*2/3)]';

/** 밝·어두 배경 공통 — 스크롤 중과 동일한 링·라인 (항상 적용) */
const HINT_RING =
  'bg-transparent shadow-[inset_0_0_0_1px_rgba(255,255,255,0.82),0_0_0_1px_rgba(15,23,42,0.42),0_0_0_2px_rgba(251,191,36,0.48),0_0_16px_rgba(251,191,36,0.22),0_5px_19px_rgba(0,0,0,0.18)]';

const SCRIM_GRADIENT = 'from-white/[0.04] via-amber-100/[0.02]';

function DualStrokeChevron({ side, sizeClass = CHEVRON_SIZE }: { side: Side; sizeClass?: string }) {
  const d = CHEVRON_PATH[side];
  return (
    <svg className={`${sizeClass} drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)]`} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d={d}
        stroke="rgba(255,255,255,0.92)"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.78}
      />
      <path
        d={d}
        stroke="rgba(15,23,42,0.88)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.92}
      />
    </svg>
  );
}

function ScrollChevron({ side }: { side: Side }) {
  return (
    <span className={`inline-flex scale-[1.12] ${NUDGE_CLASS[side]} transition-transform duration-200 ease-out`}>
      <DualStrokeChevron side={side} sizeClass={CHEVRON_SIZE} />
    </span>
  );
}

function EdgeHint({
  side,
  visible,
  pinEdges,
}: {
  side: Side;
  visible: boolean;
  pinEdges?: boolean;
}) {
  if (!visible) return null;

  const position = pinEdges
    ? side === 'top'
      ? 'top-0 inset-x-0 flex justify-center pt-2'
      : side === 'bottom'
        ? 'bottom-0 inset-x-0 flex justify-center pb-2'
        : side === 'left'
          ? 'inset-y-0 left-0 flex w-[4.5rem] items-center justify-center sm:w-20'
          : 'inset-y-0 right-0 flex w-[4.5rem] items-center justify-center sm:w-20'
    : side === 'top'
      ? 'left-1/2 top-3 -translate-x-1/2'
      : side === 'bottom'
        ? 'bottom-3 left-1/2 -translate-x-1/2'
        : side === 'left'
          ? 'left-3 top-1/2 -translate-y-1/2'
          : 'right-3 top-1/2 -translate-y-1/2';

  const gradient =
    side === 'top'
      ? `absolute inset-x-0 top-0 h-24 bg-gradient-to-b ${SCRIM_GRADIENT} to-transparent opacity-50`
      : side === 'bottom'
        ? `absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t ${SCRIM_GRADIENT} to-transparent opacity-50`
        : side === 'left'
          ? `absolute inset-y-0 left-0 w-24 bg-gradient-to-r ${SCRIM_GRADIENT} to-transparent opacity-50`
          : side === 'right'
            ? `absolute inset-y-0 right-0 w-24 bg-gradient-to-l ${SCRIM_GRADIENT} to-transparent opacity-50`
            : '';

  const label =
    side === 'top'
      ? '위로 스크롤'
      : side === 'bottom'
        ? '아래로 스크롤'
        : side === 'left'
          ? '왼쪽으로 스크롤'
          : '오른쪽으로 스크롤';

  return (
    <div
      className={`pointer-events-none absolute z-30 flex items-center justify-center ${position}`}
      aria-hidden={!visible}
    >
      {gradient ? <span className={`pointer-events-none ${gradient}`} /> : null}
      <span
        className={`relative flex shrink-0 items-center justify-center rounded-full border border-transparent ${HINT_BTN_SIZE} ${HINT_RING}`}
        title={label}
      >
        <ScrollChevron side={side} />
      </span>
    </div>
  );
}

/** 패널·탭 가장자리 — 스크롤 가능·엣지 자동 스크롤 방향 힌트 */
export default function EdgeScrollHintOverlay({
  hints,
  axes = 'both',
  pinEdges = false,
}: {
  hints: EdgeScrollHintState;
  axes?: 'both' | 'horizontal' | 'vertical';
  pinEdges?: boolean;
}) {
  const { available } = hints;
  const showH = axes === 'both' || axes === 'horizontal';
  const showV = axes === 'both' || axes === 'vertical';

  return (
    <div
      className="pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-[inherit]"
      aria-live="polite"
    >
      {showV ? (
        <>
          <EdgeHint side="top" visible={available.top} pinEdges={pinEdges} />
          <EdgeHint side="bottom" visible={available.bottom} pinEdges={pinEdges} />
        </>
      ) : null}
      {showH ? (
        <>
          <EdgeHint side="left" visible={available.left} pinEdges={pinEdges} />
          <EdgeHint side="right" visible={available.right} pinEdges={pinEdges} />
        </>
      ) : null}
    </div>
  );
}