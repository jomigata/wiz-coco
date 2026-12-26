'use client';

import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';

/** 기본 돋보기 렌즈 지름(인생태도·막대 확대) — 이전 2.5cm의 2배 */
export const CHART_MAGNIFIER_LENS_DIAMETER_CM = 5;
/** 막대 그래프 — 축소(−) 표시만 하는 렌즈 */
export const CHART_MAGNIFIER_COLLAPSED_LENS_CM = 2.5;
export const CHART_MAGNIFIER_ZOOM = 2.35;

export function chartMagnifierPrefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

const LENS_SHELL_CLASS =
  'fixed z-[400] overflow-hidden rounded-full border-2 border-slate-500/70 bg-[#cfd6e3]/95 shadow-[0_8px_28px_rgba(15,23,42,0.35)] ring-2 ring-white/80 motion-reduce:hidden';

export function ChartMagnifierLensPortal({
  clientX,
  clientY,
  lensDiameterCm,
  hostSize,
  localX,
  localY,
  magnify,
  magnified,
  variant,
}: {
  clientX: number;
  clientY: number;
  lensDiameterCm: number;
  hostSize: { w: number; h: number };
  localX: number;
  localY: number;
  magnify: number;
  magnified?: ReactNode;
  variant: 'collapsed' | 'expanded';
}) {
  if (typeof document === 'undefined' || chartMagnifierPrefersReducedMotion()) return null;
  if (hostSize.w <= 0 || hostSize.h <= 0) return null;

  const size = `${lensDiameterCm}cm`;

  return createPortal(
    <div
      className={`${LENS_SHELL_CLASS} pointer-events-none flex items-center justify-center`}
      style={{
        width: size,
        height: size,
        left: clientX,
        top: clientY,
        transform: 'translate(-50%, -50%)',
      }}
      aria-hidden
    >
      {variant === 'collapsed' ? (
        <span className="select-none text-2xl font-bold leading-none text-slate-600">−</span>
      ) : (
        <div
          className="absolute"
          style={{
            width: hostSize.w,
            height: hostSize.h,
            transform: `scale(${magnify})`,
            transformOrigin: '0 0',
            left: `calc(50% - ${localX * magnify}px)`,
            top: `calc(50% - ${localY * magnify}px)`,
          }}
        >
          {magnified}
        </div>
      )}
    </div>,
    document.body,
  );
}

/**
 * 인생태도 원형 — 마우스 추적 돋보기(항상 확대 렌즈)
 */
export function EgoOkMouseFollowMagnifier({
  children,
  magnified,
  className = '',
  lensDiameterCm = CHART_MAGNIFIER_LENS_DIAMETER_CM,
  magnify = CHART_MAGNIFIER_ZOOM,
  title = '마우스를 움직이면 돋보기로 확대됩니다',
}: {
  children: ReactNode;
  magnified: ReactNode;
  className?: string;
  lensDiameterCm?: number;
  magnify?: number;
  title?: string;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [hostSize, setHostSize] = useState({ w: 0, h: 0 });
  const [lens, setLens] = useState<{
    active: boolean;
    localX: number;
    localY: number;
    clientX: number;
    clientY: number;
  }>({ active: false, localX: 0, localY: 0, clientX: 0, clientY: 0 });

  useLayoutEffect(() => {
    const el = hostRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const sync = () => setHostSize({ w: el.clientWidth, h: el.clientHeight });
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const onMove = useCallback((e: MouseEvent<HTMLDivElement>) => {
    if (chartMagnifierPrefersReducedMotion()) return;
    const host = hostRef.current;
    if (!host) return;
    const rect = host.getBoundingClientRect();
    const localX = e.clientX - rect.left;
    const localY = e.clientY - rect.top;
    if (localX < 0 || localY < 0 || localX > rect.width || localY > rect.height) {
      setLens((prev) => (prev.active ? { ...prev, active: false } : prev));
      return;
    }
    setLens({ active: true, localX, localY, clientX: e.clientX, clientY: e.clientY });
  }, []);

  const onLeave = useCallback(() => {
    setLens((prev) => ({ ...prev, active: false }));
  }, []);

  const showLens = lens.active && !chartMagnifierPrefersReducedMotion();

  return (
    <>
      <div
        ref={hostRef}
        className={`${className} ${showLens ? 'cursor-none' : 'cursor-crosshair'}`}
        title={title}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
      >
        {children}
      </div>
      {showLens ? (
        <ChartMagnifierLensPortal
          variant="expanded"
          clientX={lens.clientX}
          clientY={lens.clientY}
          lensDiameterCm={lensDiameterCm}
          hostSize={hostSize}
          localX={lens.localX}
          localY={lens.localY}
          magnify={magnify}
          magnified={magnified}
        />
      ) : null}
    </>
  );
}