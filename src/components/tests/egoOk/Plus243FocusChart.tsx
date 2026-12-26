'use client';

import { useCallback, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { EgoOkScaleScore, EgoScaleId, OkScaleId } from '@/lib/egoOkScoring';
import {
  EGO_SCALE_PATTERN_ORDER,
  plus243RecommendedRawRange,
  rawScoreToPlus243Tier,
} from '@/lib/egogram243Plus';
import {
  PLUS243_EGO_ID_COLOR_ON_LIGHT,
  PLUS243_EGO_PATTERN_BG,
  Plus243LetterStageGlyph,
} from '@/components/tests/egoOk/Plus243Display';

/** 밝은 차트 카드 바로 아래 — 열 맞춤 알파벳 칸 */
export function Plus243ChartPatternAlphabetStrip({
  egogram,
}: {
  egogram: EgoOkScaleScore[];
}) {
  const scales = EGO_SCALE_PATTERN_ORDER.map((id) => {
    const raw = egogram.find((s) => s.id === id)?.raw ?? 0;
    return { id, tier: rawScoreToPlus243Tier(raw) };
  });
  /** 막대 열(w-10) 대비 70% 정사각, 칸 간 1px */
  const cell = '1.75rem';
  return (
    <div className="flex w-[16.75rem] max-w-full justify-center">
      <div className="inline-flex gap-px">
        {scales.map((scale) => (
          <div
            key={scale.id}
            className="flex shrink-0 items-center justify-center overflow-hidden rounded-sm shadow-sm"
            style={{
              width: cell,
              height: cell,
              backgroundColor: PLUS243_EGO_PATTERN_BG[scale.id],
            }}
            title={`${scale.id} ${scale.tier.label}`}
          >
            <div
              className="flex max-h-full max-w-full items-center justify-center leading-none pt-[3px] pb-[2px]"
              style={{ fontSize: 'calc(1.75rem * 0.76)' }}
            >
              <Plus243LetterStageGlyph
                tier={scale.tier}
                className="translate-y-px"
                letterAlign="center"
                exponentSize="lg"
                exponentColor="#ffffff"
                letterClassName="!text-[1em] font-black !leading-none !text-white drop-shadow-[0_1px_1px_rgba(15,23,42,0.55)]"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const FOCUS_CHART_ZOOM_SCALE = 1.42;
const FOCUS_CHART_CARD_SHELL =
  'w-[16.75rem] max-w-full shrink-0 rounded-2xl border border-slate-400/70 bg-[#cfd6e3] px-3 pb-2.5 pt-2.5 text-slate-800';
const FOCUS_CHART_ANCHOR_INTERACTIVE =
  'relative z-0 cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/80 motion-reduce:cursor-default';

const FOCUS_CHART_OK_STROKE = '#fb923c';
const FOCUS_CHART_OK_FILL = '#ea580c';
/** 243+ 권장구간 띠 — 3~8번 막대그래프 공통 (녹색 점선) */
const FOCUS_CHART_BAND_FILL = 'rgba(34, 197, 94, 0.2)';
const FOCUS_CHART_BAND_STROKE = 'rgba(22, 163, 74, 0.92)';
const FOCUS_CHART_EGO_SCORE_BORDER = '#2563eb';
const FOCUS_CHART_EGO_SCORE_TEXT = '#1d4ed8';

/** 오케이 막대 점수 칩과 동일 형태 — 색만 축별로 다름 */
function Plus243FocusScoreChip({
  value,
  borderColor,
  textColor,
  title,
}: {
  value: number;
  borderColor: string;
  textColor: string;
  title?: string;
}) {
  return (
    <span
      className="inline-block rounded border bg-white px-1 py-px text-[9px] font-bold leading-none tabular-nums"
      style={{ borderColor, color: textColor }}
      title={title}
    >
      {value}
    </span>
  );
}
const EGO_TO_OK_LINE: Record<EgoScaleId, OkScaleId | null> = {
  CP: 'U-',
  NP: 'U+',
  A: null,
  FC: 'I+',
  AC: 'I-',
};

/** 5열 grid — 열 중심 X (viewBox 0~100, 10·30·50·70·90%) */
const FOCUS_CHART_COL_CX = [10, 30, 50, 70, 90] as const;
function okRawForEgoColumn(
  egoId: EgoScaleId,
  okgram: readonly { id: OkScaleId; raw: number }[],
): number | null {
  const okId = EGO_TO_OK_LINE[egoId];
  if (!okId) return null;
  return okgram.find((s) => s.id === okId)?.raw ?? null;
}

type OkPlotPoint = { id: EgoScaleId; xPct: number; bottomPct: number; okRaw: number };

function buildOkPlotPoints(
  scales: readonly { id: EgoScaleId }[],
  okgram: readonly { id: OkScaleId; raw: number }[],
  max: number,
): OkPlotPoint[] {
  return scales.flatMap((scale, index) => {
    const okRaw = okRawForEgoColumn(scale.id, okgram);
    if (okRaw == null) return [];
    const clamped = Math.min(max, Math.max(0, okRaw));
    return [
      {
        id: scale.id,
        xPct: FOCUS_CHART_COL_CX[index]!,
        bottomPct: (clamped / max) * 100,
        okRaw,
      },
    ];
  });
}

/** CP–NP · FC–AC 연결선만 (% 좌표 — 점·숫자는 HTML로 원형 유지) */
function Plus243FocusOkConnectorLines({ points }: { points: OkPlotPoint[] }) {
  if (points.length === 0) return null;
  const byId = Object.fromEntries(points.map((p) => [p.id, p])) as Partial<
    Record<EgoScaleId, OkPlotPoint>
  >;
  const segments: [EgoScaleId, EgoScaleId][] = [
    ['CP', 'NP'],
    ['FC', 'AC'],
  ];
  const yFromTop = (bottomPct: number) => 100 - bottomPct;

  return (
    <svg className="pointer-events-none absolute inset-0 z-[3] h-full w-full" aria-hidden>
      {segments.map(([a, b]) => {
        const pa = byId[a];
        const pb = byId[b];
        if (!pa || !pb) return null;
        return (
          <line
            key={`${a}-${b}`}
            x1={`${pa.xPct}%`}
            y1={`${yFromTop(pa.bottomPct)}%`}
            x2={`${pb.xPct}%`}
            y2={`${yFromTop(pb.bottomPct)}%`}
            stroke={FOCUS_CHART_OK_STROKE}
            strokeWidth={2}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        );
      })}
    </svg>
  );
}

function Plus243FocusOkDotMarker({ okRaw }: { okRaw: number }) {
  return (
    <div
      className="absolute left-1/2 z-[4] flex -translate-x-1/2 translate-y-1/2 flex-col items-center"
      style={{ bottom: `${(Math.min(50, Math.max(0, okRaw)) / 50) * 100}%` }}
    >
      <div
        className="h-2.5 w-2.5 shrink-0 rounded-full border-2 bg-white"
        style={{ borderColor: FOCUS_CHART_OK_STROKE }}
      />
      <div className="mt-0.5">
        <Plus243FocusScoreChip
          value={okRaw}
          borderColor={FOCUS_CHART_OK_STROKE}
          textColor={FOCUS_CHART_OK_FILL}
        />
      </div>
    </div>
  );
}

type FocusChartScale = {
  id: EgoScaleId;
  raw: number;
  on: boolean;
  tier: ReturnType<typeof rawScoreToPlus243Tier>;
};

function Plus243FocusChartCard({
  className = '',
  scales,
  showOk,
  okgram,
  okPlotPoints,
  uniform,
  max,
  plot,
  low,
  high,
  band,
  bottomCaption,
}: {
  className?: string;
  scales: FocusChartScale[];
  showOk: boolean;
  okgram?: readonly { id: OkScaleId; raw: number }[];
  okPlotPoints: OkPlotPoint[];
  uniform: boolean;
  max: number;
  plot: number;
  low: string;
  high: string;
  band: ReturnType<typeof plus243RecommendedRawRange>;
  bottomCaption: 'default' | 'plus243-band-only';
}) {
  return (
    <div className={`${FOCUS_CHART_CARD_SHELL} shadow-sm ${className}`.trim()}>
      <div className="grid grid-cols-5">
        {scales.map((scale) => (
          <div key={`${scale.id}-score`} className="flex flex-col items-center justify-center">
            <Plus243FocusScoreChip
              value={scale.raw}
              borderColor={FOCUS_CHART_EGO_SCORE_BORDER}
              textColor={FOCUS_CHART_EGO_SCORE_TEXT}
              title={scale.tier.label}
            />
          </div>
        ))}
      </div>
      <div className="relative mt-1.5 h-[5.5rem]">
        <div className="relative z-[1] grid h-full grid-cols-5 items-end">
          {scales.map((scale) => {
            const height = Math.max(12, Math.round((Math.min(max, Math.max(0, scale.raw)) / max) * plot));
            const okRaw = showOk ? okRawForEgoColumn(scale.id, okgram!) : null;
            return (
              <div key={scale.id} className="flex h-full items-end justify-center">
                <div className="relative flex h-full w-8 items-end justify-center">
                  <div
                    aria-hidden
                    className="absolute inset-x-0 bottom-0 h-full rounded-t-lg border border-slate-500/30"
                  />
                  <div
                    className={
                      uniform || scale.on
                        ? 'relative z-[1] w-8 rounded-t-lg bg-gradient-to-b from-[#7aa6ff] to-[#3d6ef5] shadow-[0_8px_16px_rgba(61,110,245,0.18)]'
                        : 'relative z-[1] w-8 rounded-t-lg bg-[#e7ebf2]'
                    }
                    style={{ height }}
                    title={`${scale.id} ${scale.tier.label} ${scale.raw}`}
                  />
                  {okRaw != null ? <Plus243FocusOkDotMarker okRaw={okRaw} /> : null}
                </div>
              </div>
            );
          })}
        </div>
        {showOk ? <Plus243FocusOkConnectorLines points={okPlotPoints} /> : null}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 z-[2]"
          style={{ bottom: low, height: `calc(${high} - ${low})` }}
          title={`권장 구간 ${band.min}~${band.max}`}
        >
          <svg className="h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" role="presentation">
            <rect
              x="0.75"
              y="0.75"
              width="98.5"
              height="98.5"
              rx="3"
              fill={FOCUS_CHART_BAND_FILL}
              stroke={FOCUS_CHART_BAND_STROKE}
              strokeWidth="1.35"
              vectorEffect="non-scaling-stroke"
              strokeDasharray="4 4"
            />
          </svg>
        </div>
      </div>
      <div className="mt-1.5 grid grid-cols-5">
        {scales.map((scale) => (
          <span
            key={`${scale.id}-name`}
            className="text-center text-xs font-bold"
            style={{ color: scale.on ? PLUS243_EGO_ID_COLOR_ON_LIGHT[scale.id] : '#64748b' }}
          >
            {scale.id}
          </span>
        ))}
      </div>
      <p className="mt-1.5 text-center text-[10px] leading-tight text-slate-600">
        {bottomCaption === 'plus243-band-only' ? (
          <>
            <span className="font-semibold text-emerald-700">녹색 점선</span>은{' '}
            <span className="font-semibold text-emerald-700">243+</span>의 권장 구간입니다.
          </>
        ) : (
          <>
            {showOk ? (
              <>
                <span className="font-semibold text-orange-600">주황 선·숫자</span> 오케이그램 ·{' '}
              </>
            ) : null}
            <span className="font-semibold text-emerald-700">녹색 점선</span> 안이{' '}
            <span className="font-semibold text-emerald-700">권장 구간</span>입니다.
          </>
        )}
      </p>
    </div>
  );
}

export function Plus243FocusChart({
  egogram,
  focusIds,
  uniform = false,
  okgram,
  bottomCaption = 'default',
}: {
  egogram: EgoOkScaleScore[];
  focusIds: readonly EgoScaleId[];
  uniform?: boolean;
  /** 있으면 KTAA 종합 그래프처럼 CP–NP · FC–AC 오케이 선·점수 표시 */
  okgram?: readonly { id: OkScaleId; raw: number }[];
  /** 종합 해석(3번) 탭 — 최하단 안내 문구만 243+ 권장구간으로 통일 */
  bottomCaption?: 'default' | 'plus243-band-only';
}) {
  const anchorRef = useRef<HTMLDivElement>(null);
  const [zoomRect, setZoomRect] = useState<DOMRect | null>(null);
  const focus = new Set(uniform ? [] : focusIds);
  const max = 50;
  const plot = 88;
  const band = plus243RecommendedRawRange();
  const low = `${(band.min / max) * 100}%`;
  const high = `${(band.max / max) * 100}%`;
  const scales = EGO_SCALE_PATTERN_ORDER.map((id) => {
    const raw = egogram.find((s) => s.id === id)?.raw ?? 0;
    return { id, raw, on: focus.has(id), tier: rawScoreToPlus243Tier(raw) };
  });
  const showOk = Boolean(okgram && okgram.length > 0);
  const okPlotPoints = showOk ? buildOkPlotPoints(scales, okgram!, max) : [];

  const syncZoomRect = useCallback(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const el = anchorRef.current;
    if (el) setZoomRect(el.getBoundingClientRect());
  }, []);

  const clearZoomRect = useCallback(() => {
    setZoomRect(null);
  }, []);

  const cardProps = {
    scales,
    showOk,
    okgram,
    okPlotPoints,
    uniform,
    max,
    plot,
    low,
    high,
    band,
    bottomCaption,
  };

  const showZoomOverlay = zoomRect != null && typeof document !== 'undefined';

  return (
    <>
      <div
        ref={anchorRef}
        data-plus243-focus-chart=""
        tabIndex={0}
        role="img"
        aria-label="에고그램 막대 그래프 — 포커스 또는 마우스를 올리면 확대됩니다"
        title="마우스를 올리면 확대"
        className={`w-fit max-w-full shrink-0 rounded-2xl ${FOCUS_CHART_ANCHOR_INTERACTIVE}`}
        onMouseEnter={syncZoomRect}
        onMouseLeave={clearZoomRect}
        onFocus={syncZoomRect}
        onBlur={clearZoomRect}
      >
        <Plus243FocusChartCard {...cardProps} />
      </div>
      {showZoomOverlay
        ? createPortal(
            <div
              className="pointer-events-none fixed z-[300] motion-reduce:hidden"
              style={{
                left: zoomRect.left + zoomRect.width / 2,
                top: zoomRect.top + zoomRect.height / 2,
                width: zoomRect.width,
                transform: `translate(-50%, -50%) scale(${FOCUS_CHART_ZOOM_SCALE})`,
              }}
              aria-hidden
            >
              <Plus243FocusChartCard
                {...cardProps}
                className="shadow-2xl ring-2 ring-slate-500/35"
              />
            </div>,
            document.body,
          )
        : null}
    </>
  );
}