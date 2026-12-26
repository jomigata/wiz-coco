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

/** 화면상 돋보기 렌즈 지름 — 요청 2~3cm (중간값) */
const DEFAULT_LENS_DIAMETER_CM = 2.5;
const DEFAULT_MAGNIFY = 2.35;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * 차트 위에서 마우스를 따라다니는 원형 돋보기 — 렌즈 안만 확대해 보여 준다.
 * `magnified`는 `children`과 동일한 마크업(별도 SVG 인스턴스)을 넘긴다.
 */
export function EgoOkMouseFollowMagnifier({
  children,
  magnified,
  className = '',
  lensDiameterCm = DEFAULT_LENS_DIAMETER_CM,
  magnify = DEFAULT_MAGNIFY,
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
    if (prefersReducedMotion()) return;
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

  const lensCssSize = `${lensDiameterCm}cm`;
  const showLens =
    lens.active &&
    hostSize.w > 0 &&
    hostSize.h > 0 &&
    typeof document !== 'undefined' &&
    !prefersReducedMotion();

  return (
    <>
      <div
        ref={hostRef}
        className={`${className} cursor-crosshair`}
        title={title}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
      >
        {children}
      </div>
      {showLens
        ? createPortal(
            <div
              className="pointer-events-none fixed z-[400] overflow-hidden rounded-full border-2 border-slate-500/70 bg-[#cfd6e3] shadow-[0_8px_28px_rgba(15,23,42,0.35)] ring-2 ring-white/80 motion-reduce:hidden"
              style={{
                width: lensCssSize,
                height: lensCssSize,
                left: lens.clientX,
                top: lens.clientY,
                transform: 'translate(-50%, -50%)',
              }}
              aria-hidden
            >
              <div
                className="absolute"
                style={{
                  width: hostSize.w,
                  height: hostSize.h,
                  transform: `scale(${magnify})`,
                  transformOrigin: '0 0',
                  left: `calc(50% - ${lens.localX * magnify}px)`,
                  top: `calc(50% - ${lens.localY * magnify}px)`,
                }}
              >
                {magnified}
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}