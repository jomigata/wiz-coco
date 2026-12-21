'use client';

import { useCallback, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import type { EdgeScrollHintState } from '@/lib/useMouseEdgeAutoScroll';
import { isLightBackgroundAt } from '@/lib/edgeHintContrast';

type Side = 'top' | 'right' | 'bottom' | 'left';

type HintTone = 'on-dark' | 'on-light';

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

/** 기본(대기): 불투명에 가까운 노랑 · 엣지 스크롤 중(active): 투명에 가까운 노랑 */
const TONE_STYLES: Record<
  HintTone,
  { bubbleIdle: string; bubbleActive: string; scrimIdle: string; scrimActive: string; strokeOuter: string; strokeInner: string }
> = {
  'on-dark': {
    bubbleIdle:
      'border-amber-400/75 bg-amber-300/[0.92] shadow-[0_0_14px_rgba(251,191,36,0.45)] backdrop-blur-[1px]',
    bubbleActive:
      'border-amber-300/25 bg-amber-200/[0.12] shadow-[0_0_22px_rgba(251,191,36,0.2)] backdrop-blur-0',
    scrimIdle: 'from-amber-400/20 via-amber-300/6',
    scrimActive: 'from-amber-300/10 via-amber-200/3',
    strokeOuter: '#fef3c7',
    strokeInner: '#78350f',
  },
  'on-light': {
    bubbleIdle:
      'border-amber-500/80 bg-amber-300/[0.94] shadow-[0_0_12px_rgba(245,158,11,0.4)] backdrop-blur-[1px]',
    bubbleActive:
      'border-amber-400/30 bg-amber-100/[0.14] shadow-[0_0_18px_rgba(251,191,36,0.15)] backdrop-blur-0',
    scrimIdle: 'from-amber-400/18 via-amber-200/5',
    scrimActive: 'from-amber-300/8 via-amber-100/2',
    strokeOuter: '#fffbeb',
    strokeInner: '#92400e',
  },
};

function DualStrokeChevron({
  side,
  sizeClass = 'h-10 w-10',
  tone,
}: {
  side: Side;
  sizeClass?: string;
  tone: HintTone;
}) {
  const d = CHEVRON_PATH[side];
  const strokes = TONE_STYLES[tone];
  return (
    <svg className={`${sizeClass} opacity-90`} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d={d}
        stroke={strokes.strokeOuter}
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.55}
      />
      <path
        d={d}
        stroke={strokes.strokeInner}
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.75}
      />
    </svg>
  );
}

function ScrollChevron({ side, active, tone }: { side: Side; active: boolean; tone: HintTone }) {
  return (
    <span
      className={`inline-flex ${NUDGE_CLASS[side]} ${active ? 'scale-[1.12]' : 'scale-100'} transition-transform duration-200 ease-out`}
    >
      <DualStrokeChevron side={side} tone={tone} sizeClass="h-10 w-10 sm:h-11 sm:w-11" />
    </span>
  );
}

function useAdaptiveHintTone(
  visible: boolean,
  anchorRef: RefObject<HTMLElement | null>,
  side: Side,
) {
  const [tone, setTone] = useState<HintTone>('on-dark');

  const measure = useCallback(() => {
    const el = anchorRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y =
      side === 'top'
        ? Math.min(window.innerHeight - 1, rect.bottom + 14)
        : side === 'bottom'
          ? Math.max(1, rect.top - 14)
          : side === 'left'
            ? Math.min(window.innerWidth - 1, rect.right + 10)
            : Math.max(1, rect.left - 10);
    setTone(isLightBackgroundAt(x, y) ? 'on-light' : 'on-dark');
  }, [anchorRef, side]);

  useLayoutEffect(() => {
    if (!visible) return;
    measure();
    const raf = requestAnimationFrame(measure);
    document.addEventListener('scroll', measure, true);
    window.addEventListener('resize', measure);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('scroll', measure, true);
      window.removeEventListener('resize', measure);
    };
  }, [visible, measure]);

  return tone;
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
  const anchorRef = useRef<HTMLDivElement>(null);
  const tone = useAdaptiveHintTone(visible, anchorRef, side);
  const styles = TONE_STYLES[tone];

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

  const scrimTone = active ? styles.scrimActive : styles.scrimIdle;
  const gradient =
    side === 'top'
      ? `absolute inset-x-0 top-0 h-24 bg-gradient-to-b ${scrimTone} to-transparent transition-opacity duration-200 ${active ? 'opacity-60' : 'opacity-100'}`
      : side === 'bottom'
        ? `absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t ${scrimTone} to-transparent transition-opacity duration-200 ${active ? 'opacity-60' : 'opacity-100'}`
        : side === 'left'
          ? `absolute inset-y-0 left-0 w-24 bg-gradient-to-r ${scrimTone} to-transparent transition-opacity duration-200 ${active ? 'opacity-60' : 'opacity-100'}`
          : side === 'right'
            ? `absolute inset-y-0 right-0 w-24 bg-gradient-to-l ${scrimTone} to-transparent transition-opacity duration-200 ${active ? 'opacity-60' : 'opacity-100'}`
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
      ref={anchorRef}
      className={`pointer-events-none absolute z-30 flex items-center justify-center ${position}`}
      aria-hidden={!visible}
    >
      {gradient ? <span className={`pointer-events-none ${gradient}`} /> : null}
      <span
        className={`relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full border transition-all duration-200 ease-out sm:h-16 sm:w-16 ${
          active ? styles.bubbleActive : styles.bubbleIdle
        }`}
        title={label}
      >
        <ScrollChevron side={side} active={active} tone={tone} />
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