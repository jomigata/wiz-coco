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

/** 밝·어두 배경 공통 — 흰색 하이라트 + 짙은 윤곽 + 은은한 앰버 악센트 */
const HINT_RING_IDLE =
  'bg-transparent shadow-[inset_0_0_0_1px_rgba(255,255,255,0.62),0_0_0_1px_rgba(15,23,42,0.38),0_0_0_2px_rgba(251,191,36,0.22),0_6px_22px_rgba(0,0,0,0.14)]';

const HINT_RING_ACTIVE =
  'bg-transparent shadow-[inset_0_0_0_1.5px_rgba(255,255,255,0.82),0_0_0_1.5px_rgba(15,23,42,0.42),0_0_0_3px_rgba(251,191,36,0.48),0_0_24px_rgba(251,191,36,0.22),0_8px_28px_rgba(0,0,0,0.18)]';

const SCRIM_IDLE = 'from-white/[0.07] via-amber-200/[0.04]';
const SCRIM_ACTIVE = 'from-white/[0.04] via-amber-100/[0.02]';

function DualStrokeChevron({ side, sizeClass = 'h-10 w-10', emphatic = false }: { side: Side; sizeClass?: string; emphatic?: boolean }) {
  const d = CHEVRON_PATH[side];
  return (
    <svg className={`${sizeClass} drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)]`} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d={d}
        stroke="rgba(255,255,255,0.92)"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={emphatic ? 0.78 : 0.62}
      />
      <path
        d={d}
        stroke="rgba(15,23,42,0.88)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={emphatic ? 0.92 : 0.8}
      />
    </svg>
  );
}

function ScrollChevron({ side, active }: { side: Side; active: boolean }) {
  return (
    <span
      className={`inline-flex ${NUDGE_CLASS[side]} ${active ? 'scale-[1.12]' : 'scale-100'} transition-transform duration-200 ease-out`}
    >
      <DualStrokeChevron side={side} emphatic={active} sizeClass="h-10 w-10 sm:h-11 sm:w-11" />
    </span>
  );
}

function EdgeHint({
  side,
  visible,
  active,
  pinEdges,
}: {
  side: Side;
  visible: boolean;
  active: boolean;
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

  const scrimTone = active ? SCRIM_ACTIVE : SCRIM_IDLE;
  const gradient =
    side === 'top'
      ? `absolute inset-x-0 top-0 h-24 bg-gradient-to-b ${scrimTone} to-transparent transition-opacity duration-200 ${active ? 'opacity-50' : 'opacity-90'}`
      : side === 'bottom'
        ? `absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t ${scrimTone} to-transparent transition-opacity duration-200 ${active ? 'opacity-50' : 'opacity-90'}`
        : side === 'left'
          ? `absolute inset-y-0 left-0 w-24 bg-gradient-to-r ${scrimTone} to-transparent transition-opacity duration-200 ${active ? 'opacity-50' : 'opacity-90'}`
          : side === 'right'
            ? `absolute inset-y-0 right-0 w-24 bg-gradient-to-l ${scrimTone} to-transparent transition-opacity duration-200 ${active ? 'opacity-50' : 'opacity-90'}`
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
        className={`relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-transparent transition-[box-shadow,transform] duration-200 ease-out sm:h-16 sm:w-16 ${
          active ? HINT_RING_ACTIVE : HINT_RING_IDLE
        }`}
        title={label}
      >
        <ScrollChevron side={side} active={active} />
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
  const { available, active } = hints;
  const showH = axes === 'both' || axes === 'horizontal';
  const showV = axes === 'both' || axes === 'vertical';

  return (
    <div
      className="pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-[inherit]"
      aria-live="polite"
    >
      {showV ? (
        <>
          <EdgeHint side="top" visible={available.top} active={active.top} pinEdges={pinEdges} />
          <EdgeHint side="bottom" visible={available.bottom} active={active.bottom} pinEdges={pinEdges} />
        </>
      ) : null}
      {showH ? (
        <>
          <EdgeHint side="left" visible={available.left} active={active.left} pinEdges={pinEdges} />
          <EdgeHint side="right" visible={available.right} active={active.right} pinEdges={pinEdges} />
        </>
      ) : null}
    </div>
  );
}