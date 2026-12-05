'use client';

import {
  useCallback,
  useLayoutEffect,
  useMemo,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import {
  PLUS243_EXPONENT_AXIS_MINUS_COLOR,
  PLUS243_EXPONENT_AXIS_PLUS_COLOR,
  PLUS243_EXPONENT_DISPLAY_EM_CLASS,
  plus243StageAxisRowsBetweenScoreTicks,
  rawScoreToPlus243Tier,
} from '@/lib/egogram243Plus';
import { ktaaCompositeScoreToPlotY } from '@/lib/ktaaCompositePlotScale';
import { Plus243LetterStageParenLabel } from '@/components/tests/egoOk/Plus243Display';
import { type EgoOkCompositeColumn } from '@/lib/egoOkScoring';
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Customized,
} from 'recharts';

const EGO_NEG_COLOR = '#e8954a';
const EGO_POS_COLOR = '#9cc9e8';
const EGO_TOTAL_BOX_STROKE = '#0284c7';
const OK_LINE_COLOR = '#d32f2f';
/** 0~23 하늘 · 24~35 흰 · 36~50 살구 */
const ZONE_WHITE = '#ffffff';
const ZONE_SKY = '#d6e8f5';
const ZONE_APRICOT = '#f6c9a8';
const GRAPH_SKY_TO = 23;
const GRAPH_WHITE_FROM = 24;
const GRAPH_WHITE_TO = 35;
const GRAPH_APRICOT_FROM = 36;

const CHART_PLOT_HEIGHT_PX = Math.round(680 * (2 / 3) * 1.2);
const CHART_PLOT_HEIGHT_COMPACT_PX = 168;

/** 좌측 눈금·가로 실선 (10점 없음 · 29 눈금은 29.5 높이에 표시) */
const Y_TICK_SCORE_AT_29 = 29.5;
const Y_SCORE_TICKS = [0, 16, 23, Y_TICK_SCORE_AT_29, 36, 43, 50] as const;

function formatKtaaYAxisTick(value: number): string {
  if (value === Y_TICK_SCORE_AT_29) return '29';
  return Number.isInteger(value) ? String(value) : String(value);
}

function ktaaYAxisTickLabelsForCopy(): string {
  return Y_SCORE_TICKS.map((v) => (v === Y_TICK_SCORE_AT_29 ? '29(29.5)' : String(v))).join('·');
}
/** 243+ 6구간 중앙용 — 10·16 사이 C- 등 (표시 눈금과 분리) */
const Y_PLUS243_BAND_TICKS = [0, 10, 16, 23, 29, 36, 43, 50] as const;
const Y_GRID_STROKE = '#94a3b8';

const COLUMN_ORDER = ['CP', 'NP', 'A', 'FC', 'AC'] as const;

const Y_AXIS_WIDTH = 56;
/** 플롯 좌·우 바깥 여백 (우측 라벨 여유 · 좌측은 단계 라벨 앞만 최소) */
const CHART_MARGIN_RIGHT = 16;
const CHART_MARGIN_LEFT_OUTER = 4;
/** 단계 (패턴) 라벨의 `)` 와 플롯 테두리 사이 */
const LABEL_INSET_FROM_PLOT_PX = 12;
/** 플롯 상·하 대칭 (이고 합계 라벨·척도명 간격) */
const CHART_EDGE_MARGIN = 8;
const CHART_MARGIN = {
  top: CHART_EDGE_MARGIN,
  right: CHART_MARGIN_RIGHT,
  left: CHART_MARGIN_LEFT_OUTER + Y_AXIS_WIDTH,
  bottom: CHART_EDGE_MARGIN,
};

/** 상·하 척도명 ↔ 플롯 테두리 HTML 간격 (동일 px) */
const TRAIT_LABEL_PLOT_GAP_PX = 6;
const TRAIT_LABEL_PLOT_GAP_TOP = { paddingBottom: TRAIT_LABEL_PLOT_GAP_PX };
const TRAIT_LABEL_PLOT_GAP_BOTTOM = { paddingTop: TRAIT_LABEL_PLOT_GAP_PX };
const BOTTOM_TRAIT_TO_CODE_GAP = 'pt-2.5';

const COLUMN_TRAIT_TITLE_CLASS =
  'flex items-center justify-center px-0.5 text-center text-[10px] font-semibold leading-tight text-gray-700 sm:text-xs';

const COLUMN_TRAIT_TITLE_COMPACT_CLASS =
  'flex items-center justify-center px-px text-center text-[7px] font-semibold leading-[1.15] text-gray-700 sm:text-[8px]';

/** 상단 척도명과 동일 글자 크기(패턴·단계 라벨용) */
const TRAIT_LABEL_TEXT_CLASS = 'text-[10px] font-semibold leading-tight text-gray-700 sm:text-xs';
const TRAIT_LABEL_TEXT_COMPACT_CLASS =
  'text-[7px] font-semibold leading-[1.15] text-gray-700 sm:text-[8px]';

const AXIS_243_EXPONENT_PLUS = PLUS243_EXPONENT_AXIS_PLUS_COLOR;
const AXIS_243_EXPONENT_MINUS = PLUS243_EXPONENT_AXIS_MINUS_COLOR;

/** 좌측 243 패턴(알파벳) — 상단 척도명보다 한 단계 크게 */
const AXIS_243_PATTERN_LETTER_CLASS =
  'text-xs font-bold leading-tight text-gray-800 sm:text-sm';
const AXIS_243_PATTERN_LETTER_COMPACT_CLASS =
  'text-[9px] font-bold leading-tight text-gray-800 sm:text-[11px]';
/** 지수는 알파벳 대비 더 크게 */
const AXIS_243_EXPONENT_EM_CLASS = PLUS243_EXPONENT_DISPLAY_EM_CLASS;
const AXIS_243_EXPONENT_EM_COMPACT_CLASS = 'text-[1.05em]';

const COLUMN_DIVIDER_CLASS = 'border-r-2 border-slate-500/80';

type KtaaPlotBox = { left: number; top: number; width: number; height: number };

const PLUS243_AXIS_ROWS = plus243StageAxisRowsBetweenScoreTicks(Y_PLUS243_BAND_TICKS);

/** 좌측 점수 눈금 사이(6구간)에 243+ 패턴·N단계 */
function Plus243LeftAxisBandLabels({
  plotBox,
  compact,
  marginLeftOuterPx,
  labelInsetFromPlotPx,
}: {
  plotBox: KtaaPlotBox | null;
  compact: boolean;
  marginLeftOuterPx: number;
  labelInsetFromPlotPx: number;
}) {
  if (!plotBox) return null;
  const yOf = (dataScore: number) =>
    plotBox.top + plotBox.height * (1 - ktaaCompositeScoreToPlotY(dataScore) / 50);
  const traitTextClass = compact ? TRAIT_LABEL_TEXT_COMPACT_CLASS : TRAIT_LABEL_TEXT_CLASS;
  const patternLetterClass = compact
    ? AXIS_243_PATTERN_LETTER_COMPACT_CLASS
    : AXIS_243_PATTERN_LETTER_CLASS;
  const exponentEmClass = compact ? AXIS_243_EXPONENT_EM_COMPACT_CLASS : AXIS_243_EXPONENT_EM_CLASS;
  const halo = '0 0 2px #fff, 0 0 2px #fff';
  const left = marginLeftOuterPx;
  const width = Math.max(0, plotBox.left - marginLeftOuterPx - labelInsetFromPlotPx);
  return (
    <div className="pointer-events-none absolute inset-0 z-10">
      {PLUS243_AXIS_ROWS.map((row) => {
        const top = yOf(row.center);
        const tier = rawScoreToPlus243Tier(row.center);
        return (
          <div
            key={row.stage}
            className="absolute flex justify-end text-right"
            style={{
              left,
              width,
              top,
              transform: 'translateY(-50%)',
              textShadow: halo,
            }}
          >
            <Plus243LetterStageParenLabel
              tier={tier}
              layout="stagePattern"
              exponentPosition="middle"
              letterClassName={patternLetterClass}
              suffixClassName={traitTextClass}
              exponentPlusColor={AXIS_243_EXPONENT_PLUS}
              exponentMinusColor={AXIS_243_EXPONENT_MINUS}
              exponentEmClass={exponentEmClass}
            />
          </div>
        );
      })}
    </div>
  );
}

type YScale = ((v: number) => number) & { bandwidth?: () => number };

type PlotBackgroundProps = {
  offset?: { left: number; top: number; width: number; height: number };
  yAxisMap?: Record<string, { scale: YScale }>;
};

/** Recharts offset과 동일한 픽셀 박스로 5열 라벨 정렬 */
function KtaaPlotLabelColumns({
  plotBox,
  children,
  className = '',
  style,
}: {
  plotBox: KtaaPlotBox | null;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  const fallbackLeft = CHART_MARGIN.left;
  const fallbackWidth = `calc(100% - ${fallbackLeft + CHART_MARGIN.right}px)`;
  const gridStyle = plotBox
    ? { marginLeft: plotBox.left, width: plotBox.width }
    : { marginLeft: fallbackLeft, width: fallbackWidth };

  return (
    <div className={`w-full ${className}`} style={style}>
      <div className="grid grid-cols-5 gap-0" style={gridStyle}>
        {children}
      </div>
    </div>
  );
}

function KtaaPlotLayoutReporter(props: {
  offset?: { left: number; top: number; width: number; height: number };
  onPlotBox?: (box: KtaaPlotBox) => void;
}) {
  const { offset, onPlotBox } = props;
  useLayoutEffect(() => {
    if (offset?.width && onPlotBox) {
      onPlotBox({
        left: offset.left,
        top: offset.top,
        width: offset.width,
        height: offset.height,
      });
    }
  }, [offset?.left, offset?.top, offset?.width, offset?.height, onPlotBox]);
  return null;
}

const PLOT_FRAME_STROKE = '#64748b';

function scoreBandRect(
  x: number,
  w: number,
  fromRaw: number,
  toRaw: number,
  fill: string,
  key: string,
  scale: YScale,
) {
  const y1 = scale(ktaaCompositeScoreToPlotY(fromRaw));
  const y2 = scale(ktaaCompositeScoreToPlotY(toRaw));
  const y = Math.min(y1, y2);
  const h = Math.abs(y2 - y1);
  return <rect key={key} x={x} y={y} width={w} height={h} fill={fill} />;
}

/** 전 열 동일: 0~23 하늘, 24~35 흰, 36~50 살구 */
function KtaaPlotBackground(props: PlotBackgroundProps) {
  const { offset, yAxisMap } = props;
  if (!offset?.width || !yAxisMap) return null;
  const scale = Object.values(yAxisMap)[0]?.scale;
  if (!scale) return null;

  const { left, top, width, height } = offset;
  const colW = width / COLUMN_ORDER.length;
  const clipId = 'ktaa-plot-clip';

  return (
    <g>
      <defs>
        <clipPath id={clipId}>
          <rect x={left} y={top} width={width} height={height} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        {scoreBandRect(left, width, 0, GRAPH_SKY_TO, ZONE_SKY, 'band-sky', scale)}
        {scoreBandRect(left, width, GRAPH_WHITE_FROM, GRAPH_WHITE_TO, ZONE_WHITE, 'band-mid', scale)}
        {scoreBandRect(left, width, GRAPH_APRICOT_FROM, 50, ZONE_APRICOT, 'band-apricot', scale)}
        {[1, 2, 3, 4].map((k) => (
          <line
            key={`col-${k}`}
            x1={left + k * colW}
            y1={top}
            x2={left + k * colW}
            y2={top + height}
            stroke={PLOT_FRAME_STROKE}
            strokeWidth={2}
          />
        ))}
      </g>
    </g>
  );
}

/** 좌측 눈금(Y_SCORE_TICKS) 높이에 맞춘 얇은 회색 가로 실선 */
function KtaaScoreGridLines(props: PlotBackgroundProps) {
  const { offset, yAxisMap } = props;
  if (!offset?.width || !yAxisMap) return null;
  const scale = Object.values(yAxisMap)[0]?.scale;
  if (!scale) return null;
  const { left, top, width, height } = offset;
  return (
    <g clipPath={`url(#ktaa-plot-clip)`} pointerEvents="none">
      {Y_SCORE_TICKS.map((score) => {
        const y = scale(score);
        if (y < top - 0.5 || y > top + height + 0.5) return null;
        return (
          <line
            key={score}
            x1={left}
            y1={y}
            x2={left + width}
            y2={y}
            stroke={Y_GRID_STROKE}
            strokeWidth={1}
          />
        );
      })}
    </g>
  );
}

function KtaaPlotFrameBorder(props: {
  offset?: { left: number; top: number; width: number; height: number };
}) {
  const { offset } = props;
  if (!offset?.width) return null;
  const { left, top, width, height } = offset;
  return (
    <rect
      x={left}
      y={top}
      width={width}
      height={height}
      fill="none"
      stroke={PLOT_FRAME_STROKE}
      strokeWidth={2}
    />
  );
}

type ChartRow = EgoOkCompositeColumn & {
  xLabel: string;
  /** CP·NP 구간만 (A 미연결) */
  okLineCpNp: number | null;
  /** FC·AC 구간만 */
  okLineFcAc: number | null;
  /** 23~29점 → 23~29.5 플롯 축 막대 스택 */
  egoNegativePlot: number;
  egoPositivePlot: number;
  okLineCpNpPlot: number | null;
  okLineFcAcPlot: number | null;
};

function ktaaStackedEgoPlotValues(egoNegative: number, egoTotal: number): {
  egoNegativePlot: number;
  egoPositivePlot: number;
} {
  const negPlot = ktaaCompositeScoreToPlotY(egoNegative);
  const totalPlot = ktaaCompositeScoreToPlotY(egoTotal);
  return {
    egoNegativePlot: negPlot,
    egoPositivePlot: Math.max(0, totalPlot - negPlot),
  };
}

const OK_DOT_R = 7;
const SUM_LABEL_BOX_H = 18;
const SUM_LABEL_GAP = 4;

function sumLabelBoxWidth(value: number): number {
  return Math.max(26, String(value).length * 8 + 10);
}

type SumLabelRect = { x: number; y: number; w: number; textX: number };

function sumLabelAboveDot(cx: number, cy: number, boxW: number): SumLabelRect {
  return {
    x: cx - boxW / 2,
    y: cy - OK_DOT_R - SUM_LABEL_GAP - SUM_LABEL_BOX_H,
    w: boxW,
    textX: cx,
  };
}

function sumLabelBelowDot(cx: number, cy: number, boxW: number): SumLabelRect {
  return {
    x: cx - boxW / 2,
    y: cy + OK_DOT_R + SUM_LABEL_GAP,
    w: boxW,
    textX: cx,
  };
}

function sumLabelAboveBar(cx: number, cyBarTop: number, boxW: number): SumLabelRect {
  return {
    x: cx - boxW / 2,
    y: cyBarTop - SUM_LABEL_GAP - SUM_LABEL_BOX_H,
    w: boxW,
    textX: cx,
  };
}

function sumLabelRectsOverlapY(a: SumLabelRect, b: SumLabelRect): boolean {
  const aTop = a.y;
  const aBottom = a.y + SUM_LABEL_BOX_H;
  const bTop = b.y;
  const bBottom = b.y + SUM_LABEL_BOX_H;
  return aTop < bBottom && bTop < aBottom;
}

/** 이고 합계 박스 vs 오케이 합계 박스 · 점 · 라인(점 Y) */
function egoSumOverlapsOkObstacles(
  ego: SumLabelRect,
  cyOk: number,
  okRect: SumLabelRect,
): boolean {
  if (sumLabelRectsOverlapY(ego, okRect)) return true;
  const pad = SUM_LABEL_GAP;
  const blockTop = cyOk - OK_DOT_R - pad;
  const blockBottom = cyOk + OK_DOT_R + pad;
  const egoTop = ego.y;
  const egoBottom = ego.y + SUM_LABEL_BOX_H;
  return egoTop < blockBottom && blockTop < egoBottom;
}

const EGO_SUM_NUDGE_MAX_PX = 220;

function egoSumMinYWhenScoresEqual(okRect: SumLabelRect): number {
  return okRect.y + SUM_LABEL_BOX_H + SUM_LABEL_GAP;
}

function egoSumPlacementValid(
  ego: SumLabelRect,
  cyOk: number,
  okRect: SumLabelRect,
  scoresEqual: boolean,
): boolean {
  if (scoresEqual && ego.y < egoSumMinYWhenScoresEqual(okRect)) return false;
  return !egoSumOverlapsOkObstacles(ego, cyOk, okRect);
}

/** 겹치면 이고 합계만 위·아래로 이동(오케이 합계·점·선 위치는 유지) */
function nudgeEgoSumVertically(
  ego: SumLabelRect,
  cyOk: number,
  okRect: SumLabelRect,
  scoresEqual: boolean,
): SumLabelRect {
  if (egoSumPlacementValid(ego, cyOk, okRect, scoresEqual)) return ego;
  for (let d = 1; d <= EGO_SUM_NUDGE_MAX_PX; d++) {
    const up: SumLabelRect = { ...ego, y: ego.y - d };
    if (egoSumPlacementValid(up, cyOk, okRect, scoresEqual)) return up;
    const down: SumLabelRect = { ...ego, y: ego.y + d };
    if (egoSumPlacementValid(down, cyOk, okRect, scoresEqual)) return down;
  }
  if (scoresEqual) {
    const pinned: SumLabelRect = {
      ...ego,
      y: egoSumMinYWhenScoresEqual(okRect),
    };
    if (egoSumPlacementValid(pinned, cyOk, okRect, scoresEqual)) return pinned;
  }
  return ego;
}

const SEG_LABEL_TEXT_H = 14;
/** 합계 박스·점과의 여유 (층 숫자를 더 멀리 밀기) */
const SEG_LABEL_OBSTACLE_RECT_INFLATE_Y = 8;
const SEG_LABEL_OBSTACLE_DOT_EXTRA_R = 10;

type SegmentLabelObstacle =
  | { kind: 'rect'; rect: SumLabelRect }
  | { kind: 'dot'; cx: number; cy: number; r: number };

function segmentLabelBounds(centerY: number, cx: number, value: number) {
  const halfW = Math.max(9, String(value).length * 4.5);
  const halfH = SEG_LABEL_TEXT_H / 2;
  return {
    left: cx - halfW,
    right: cx + halfW,
    top: centerY - halfH,
    bottom: centerY + halfH,
  };
}

function boundsOverlap(
  a: { left: number; right: number; top: number; bottom: number },
  b: { left: number; right: number; top: number; bottom: number },
): boolean {
  return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
}

function segmentLabelOverlapsObstacles(
  centerY: number,
  cx: number,
  value: number,
  obstacles: SegmentLabelObstacle[],
): boolean {
  const box = segmentLabelBounds(centerY, cx, value);
  for (const o of obstacles) {
    if (o.kind === 'dot') {
      const r = o.r + SEG_LABEL_OBSTACLE_DOT_EXTRA_R;
      const closestX = Math.max(box.left, Math.min(o.cx, box.right));
      const closestY = Math.max(box.top, Math.min(o.cy, box.bottom));
      const dx = o.cx - closestX;
      const dy = o.cy - closestY;
      if (dx * dx + dy * dy < r * r) return true;
    } else {
      const r = o.rect;
      if (
        boundsOverlap(box, {
          left: r.x,
          right: r.x + r.w,
          top: r.y - SEG_LABEL_OBSTACLE_RECT_INFLATE_Y,
          bottom: r.y + SUM_LABEL_BOX_H + SEG_LABEL_OBSTACLE_RECT_INFLATE_Y,
        })
      ) {
        return true;
      }
    }
  }
  return false;
}

function findSegmentLabelY(
  preferredY: number,
  searchMinY: number,
  searchMaxY: number,
  cx: number,
  value: number,
  obstacles: SegmentLabelObstacle[],
): number {
  const lo = Math.min(searchMinY, searchMaxY);
  const hi = Math.max(searchMinY, searchMaxY);
  if (lo >= hi) return preferredY;

  const pref = Math.min(hi, Math.max(lo, preferredY));
  if (!segmentLabelOverlapsObstacles(pref, cx, value, obstacles)) return pref;

  for (let d = 1; d <= hi - lo; d++) {
    const up = pref - d;
    if (up >= lo && !segmentLabelOverlapsObstacles(up, cx, value, obstacles)) return up;
    const down = pref + d;
    if (down <= hi && !segmentLabelOverlapsObstacles(down, cx, value, obstacles)) return down;
  }

  let bestY = pref;
  let bestDist = Number.POSITIVE_INFINITY;
  for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
    if (segmentLabelOverlapsObstacles(y, cx, value, obstacles)) continue;
    const dist = Math.abs(y - pref);
    if (dist < bestDist) {
      bestDist = dist;
      bestY = y;
    }
  }
  return bestY;
}

function computeColumnSumLayout(
  row: ChartRow,
  cx: number,
  yScale: YScale,
): { cyOk: number | null; okRect: SumLabelRect | null; egoRect: SumLabelRect } | null {
  if (row.egoTotal <= 0) return null;
  const cyBarTop = yScale(ktaaCompositeScoreToPlotY(row.egoTotal));
  const egoW = sumLabelBoxWidth(row.egoTotal);

  if (row.id === 'A') {
    return {
      cyOk: null,
      okRect: null,
      egoRect: sumLabelAboveBar(cx, cyBarTop, egoW),
    };
  }

  const ok = row.okLineCpNp ?? row.okLineFcAc;
  if (ok == null) return null;
  const cyOk = yScale(ktaaCompositeScoreToPlotY(ok));
  const { ok: okRect, ego: egoRectInitial } = resolveOkEgoSumLabels(
    ok,
    row.egoTotal,
    cx,
    cyOk,
    cyBarTop,
  );
  const scoresEqual = ok === row.egoTotal;
  const egoRect = nudgeEgoSumVertically(egoRectInitial, cyOk, okRect, scoresEqual);
  return { cyOk, okRect, egoRect };
}

function segmentObstaclesFromLayout(
  cx: number,
  layout: { cyOk: number | null; okRect: SumLabelRect | null; egoRect: SumLabelRect },
): SegmentLabelObstacle[] {
  const obstacles: SegmentLabelObstacle[] = [{ kind: 'rect', rect: layout.egoRect }];
  if (layout.okRect) obstacles.push({ kind: 'rect', rect: layout.okRect });
  if (layout.cyOk != null) {
    obstacles.push({ kind: 'dot', cx, cy: layout.cyOk, r: OK_DOT_R });
  }
  return obstacles;
}

/** 겹치지 않으면 이고=막대 위 · 오케이=점 근처(점수 큰 쪽 위). 동점이면 오케이 합계가 항상 위 */
function resolveOkEgoSumLabels(
  ok: number,
  ego: number,
  cx: number,
  cyOk: number,
  cyBarTop: number,
): { ok: SumLabelRect; ego: SumLabelRect } {
  const okW = sumLabelBoxWidth(ok);
  const egoW = sumLabelBoxWidth(ego);
  const scoresEqual = ok === ego;

  if (scoresEqual) {
    const okRect = sumLabelAboveDot(cx, cyOk, okW);
    const egoAboveBar = sumLabelAboveBar(cx, cyBarTop, egoW);
    const minEgoY = egoSumMinYWhenScoresEqual(okRect);
    if (egoAboveBar.y >= minEgoY && !sumLabelRectsOverlapY(egoAboveBar, okRect)) {
      return { ok: okRect, ego: egoAboveBar };
    }
    const egoBelowOk: SumLabelRect = {
      x: cx - egoW / 2,
      y: minEgoY,
      w: egoW,
      textX: cx,
    };
    return { ok: okRect, ego: egoBelowOk };
  }

  const egoAboveBar = sumLabelAboveBar(cx, cyBarTop, egoW);
  const okOnTop = ok > ego;
  const okPreferred = okOnTop
    ? sumLabelAboveDot(cx, cyOk, okW)
    : sumLabelBelowDot(cx, cyOk, okW);
  const okAlternate = okOnTop
    ? sumLabelBelowDot(cx, cyOk, okW)
    : sumLabelAboveDot(cx, cyOk, okW);

  if (!sumLabelRectsOverlapY(egoAboveBar, okPreferred)) {
    return { ok: okPreferred, ego: egoAboveBar };
  }
  if (!sumLabelRectsOverlapY(egoAboveBar, okAlternate)) {
    return { ok: okAlternate, ego: egoAboveBar };
  }

  if (ok > ego) {
    return {
      ok: sumLabelAboveDot(cx, cyOk, okW),
      ego: sumLabelBelowDot(cx, cyOk, egoW),
    };
  }
  return {
    ok: sumLabelBelowDot(cx, cyOk, okW),
    ego: sumLabelAboveDot(cx, cyOk, egoW),
  };
}

function SumLabelBox({
  rect,
  value,
  stroke,
  fill,
}: {
  rect: SumLabelRect;
  value: number;
  stroke: string;
  fill: string;
}) {
  return (
    <g>
      <rect
        x={rect.x}
        y={rect.y}
        width={rect.w}
        height={SUM_LABEL_BOX_H}
        rx={0}
        fill="#fff"
        stroke={stroke}
        strokeWidth={stroke === OK_LINE_COLOR ? 1 : 1.5}
      />
      <text
        x={rect.textX}
        y={rect.y + 13}
        textAnchor="middle"
        fill={fill}
        fontSize={11}
        fontWeight={700}
      >
        {value}
      </text>
    </g>
  );
}

function createKtaaOkEgoSumLabels(chartData: ChartRow[]) {
  return function KtaaOkEgoSumLabels(props: PlotBackgroundProps) {
    const { offset, yAxisMap } = props;
    if (!offset?.width || !yAxisMap) return null;
    const yScale = Object.values(yAxisMap)[0]?.scale;
    if (!yScale) return null;

    const { left, width } = offset;
    const colW = width / COLUMN_ORDER.length;

    return (
      <g>
        {chartData.map((row) => {
          const colIndex = COLUMN_ORDER.indexOf(row.id);
          if (colIndex < 0) return null;
          const cx = left + colIndex * colW + colW / 2;
          const layout = computeColumnSumLayout(row, cx, yScale);
          if (!layout) return null;

          if (row.id === 'A') {
            return (
              <SumLabelBox
                key={`sums-${row.id}`}
                rect={layout.egoRect}
                value={row.egoTotal}
                stroke={EGO_TOTAL_BOX_STROKE}
                fill="#0c4a6e"
              />
            );
          }

          const ok = row.okLineCpNp ?? row.okLineFcAc;
          if (ok == null || layout.okRect == null) return null;
          return (
            <g key={`sums-${row.id}`}>
              <SumLabelBox
                rect={layout.okRect}
                value={ok}
                stroke={OK_LINE_COLOR}
                fill={OK_LINE_COLOR}
              />
              <SumLabelBox
                rect={layout.egoRect}
                value={row.egoTotal}
                stroke={EGO_TOTAL_BOX_STROKE}
                fill="#0c4a6e"
              />
            </g>
          );
        })}
      </g>
    );
  };
}

function OkLineDot(props: { cx?: number; cy?: number; payload?: ChartRow }) {
  const { cx, cy, payload } = props;
  const hasOk =
    payload?.okLineCpNp != null || payload?.okLineFcAc != null;
  if (cx == null || cy == null || !hasOk) return null;
  return (
    <circle cx={cx} cy={cy} r={OK_DOT_R} fill={OK_LINE_COLOR} stroke="#fff" strokeWidth={2} />
  );
}

function createKtaaEgoSegmentLabels(chartData: ChartRow[]) {
  return function KtaaEgoSegmentLabels(props: PlotBackgroundProps) {
    const { offset, yAxisMap } = props;
    if (!offset?.width || !yAxisMap) return null;
    const yScale = Object.values(yAxisMap)[0]?.scale;
    if (!yScale) return null;

    const { left, width } = offset;
    const colW = width / COLUMN_ORDER.length;

    return (
      <g>
        {chartData.map((row) => {
          const colIndex = COLUMN_ORDER.indexOf(row.id);
          if (colIndex < 0) return null;
          const cx = left + colIndex * colW + colW / 2;
          const layout = computeColumnSumLayout(row, cx, yScale);
          const obstacles = layout ? segmentObstaclesFromLayout(cx, layout) : [];

          const y0 = yScale(ktaaCompositeScoreToPlotY(0));
          const yNeg = yScale(ktaaCompositeScoreToPlotY(row.egoNegative));
          const yTotal = yScale(ktaaCompositeScoreToPlotY(row.egoTotal));
          const segments: { key: string; value: number; segTop: number; segBottom: number }[] = [];
          if (row.egoNegative > 0 && y0 - yNeg >= 12) {
            segments.push({
              key: 'neg',
              value: row.egoNegative,
              segTop: yNeg,
              segBottom: y0,
            });
          }
          if (row.egoPositive > 0 && yNeg - yTotal >= 12) {
            segments.push({
              key: 'pos',
              value: row.egoPositive,
              segTop: yTotal,
              segBottom: yNeg,
            });
          }

          const barTop = Math.min(yTotal, yNeg, y0);
          const barBottom = Math.max(yTotal, yNeg, y0);
          const searchMinY = barTop + SEG_LABEL_TEXT_H / 2 + 4;
          const searchMaxY = barBottom - SEG_LABEL_TEXT_H / 2 - 4;

          return segments.map((seg) => {
            const preferred = (seg.segTop + seg.segBottom) / 2 + 4;
            const labelY =
              obstacles.length > 0
                ? findSegmentLabelY(preferred, searchMinY, searchMaxY, cx, seg.value, obstacles)
                : preferred;

            return (
              <text
                key={`${row.id}-${seg.key}`}
                x={cx}
                y={labelY}
                textAnchor="middle"
                fill="#fff"
                fontSize={11}
                fontWeight={600}
                stroke="#00000033"
                strokeWidth={0.4}
                paintOrder="stroke"
              >
                {seg.value}
              </text>
            );
          });
        })}
      </g>
    );
  };
}

export default function EgoOkKtaaCompositeChart({
  columns,
  compact = false,
}: {
  columns: EgoOkCompositeColumn[];
  /** 호출부 호환. 배경·단계 경계 점선은 성별과 무관하게 고정 */
  gender?: string;
  /** 종합 요약 등 — 축소 KTAA 종합 그래프 */
  compact?: boolean;
}) {
  const plotHeightPx = compact ? CHART_PLOT_HEIGHT_COMPACT_PX : CHART_PLOT_HEIGHT_PX;
  const yAxisWidth = compact ? 42 : Y_AXIS_WIDTH;
  const marginLeftOuter = compact ? 3 : CHART_MARGIN_LEFT_OUTER;
  const marginRight = compact ? 12 : CHART_MARGIN_RIGHT;
  const labelInsetFromPlot = compact ? 8 : LABEL_INSET_FROM_PLOT_PX;
  const chartMargin = compact
    ? { top: 4, right: marginRight, left: marginLeftOuter + yAxisWidth, bottom: 4 }
    : CHART_MARGIN;
  const barSize = compact ? 20 : 52;
  const yTicks = [...Y_SCORE_TICKS];
  const columnDividerClass = compact ? 'border-r border-slate-400/70' : COLUMN_DIVIDER_CLASS;
  const traitTitleClass = compact ? COLUMN_TRAIT_TITLE_COMPACT_CLASS : COLUMN_TRAIT_TITLE_CLASS;
  const traitGapTop = compact ? { paddingBottom: 2 } : TRAIT_LABEL_PLOT_GAP_TOP;
  const traitGapBottom = compact ? { paddingTop: 2 } : TRAIT_LABEL_PLOT_GAP_BOTTOM;
  const PlotBackgroundLayer = KtaaPlotBackground;

  const data: ChartRow[] = columns.map((col) => {
    const egoPlot = ktaaStackedEgoPlotValues(col.egoNegative, col.egoTotal);
    const okPlot =
      col.okLine != null ? ktaaCompositeScoreToPlotY(col.okLine) : null;
    return {
      ...col,
      xLabel: col.codeLabel,
      okLineCpNp: col.id === 'CP' || col.id === 'NP' ? col.okLine : null,
      okLineFcAc: col.id === 'FC' || col.id === 'AC' ? col.okLine : null,
      okLineCpNpPlot:
        col.id === 'CP' || col.id === 'NP' ? okPlot : null,
      okLineFcAcPlot:
        col.id === 'FC' || col.id === 'AC' ? okPlot : null,
      ...egoPlot,
    };
  });

  const OkEgoSumLabelsLayer = useMemo(() => createKtaaOkEgoSumLabels(data), [data]);
  const EgoSegmentLabelsLayer = useMemo(() => createKtaaEgoSegmentLabels(data), [data]);

  const [plotBox, setPlotBox] = useState<KtaaPlotBox | null>(null);
  const handlePlotBox = useCallback((box: KtaaPlotBox) => {
    setPlotBox((prev) =>
      prev &&
      prev.left === box.left &&
      prev.top === box.top &&
      prev.width === box.width &&
      prev.height === box.height
        ? prev
        : box,
    );
  }, []);

  return (
    <div
      className={
        compact
          ? 'overflow-hidden rounded-lg bg-white text-gray-900 ring-1 ring-slate-200/80'
          : 'overflow-hidden rounded-xl border border-sky-200 bg-white text-gray-900 shadow-inner'
      }
    >
      {!compact ? (
        <div className="border-b border-sky-100 bg-gradient-to-r from-sky-50 to-white px-4 py-3">
          <p className="text-sm font-bold text-sky-900">
            ◈ 이고-오케이 그램 (Ego-Ok Gram) 의 종합 결과 그래프
          </p>
        </div>
      ) : null}

      <KtaaPlotLabelColumns plotBox={plotBox} style={traitGapTop}>
        {columns.map((col, index) => (
          <div
            key={col.id}
            className={`${traitTitleClass} ${index < columns.length - 1 ? columnDividerClass : ''}`}
          >
            {col.topLabel}
          </div>
        ))}
      </KtaaPlotLabelColumns>

      <div className="relative w-full leading-none" style={{ height: plotHeightPx }}>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={chartMargin} style={{ background: 'transparent' }}>
            <Customized component={PlotBackgroundLayer} />
            <Customized component={KtaaScoreGridLines} />
            <YAxis
              domain={[0, 50]}
              allowDataOverflow
              padding={{ top: 0, bottom: 0 }}
              ticks={yTicks}
              tickFormatter={formatKtaaYAxisTick}
              tick={{ fill: '#64748b', fontSize: compact ? 8 : 10 }}
              axisLine={{ stroke: '#94a3b8' }}
              width={yAxisWidth}
            />
            <XAxis
              dataKey="xLabel"
              hide
              height={0}
              padding={{ left: 0, right: 0 }}
            />
            <Bar
              dataKey="egoNegativePlot"
              stackId="ego"
              fill={EGO_NEG_COLOR}
              barSize={barSize}
              radius={[0, 0, 0, 0]}
            />
            <Bar
              dataKey="egoPositivePlot"
              stackId="ego"
              fill={EGO_POS_COLOR}
              barSize={barSize}
              radius={[2, 2, 0, 0]}
            />
            <Line
              type="linear"
              dataKey="okLineCpNpPlot"
              stroke={OK_LINE_COLOR}
              strokeWidth={compact ? 2 : 3}
              dot={<OkLineDot />}
              activeDot={false}
              connectNulls={false}
              isAnimationActive={false}
            />
            <Line
              type="linear"
              dataKey="okLineFcAcPlot"
              stroke={OK_LINE_COLOR}
              strokeWidth={compact ? 2 : 3}
              dot={<OkLineDot />}
              activeDot={false}
              connectNulls={false}
              isAnimationActive={false}
            />
            <Customized component={KtaaPlotFrameBorder} />
            <Customized component={OkEgoSumLabelsLayer} />
            <Customized component={EgoSegmentLabelsLayer} />
            <Customized
              component={(props: { offset?: { left: number; top: number; width: number; height: number } }) => (
                <KtaaPlotLayoutReporter offset={props.offset} onPlotBox={handlePlotBox} />
              )}
            />
          </ComposedChart>
        </ResponsiveContainer>
        <Plus243LeftAxisBandLabels
          plotBox={plotBox}
          compact={compact}
          marginLeftOuterPx={marginLeftOuter}
          labelInsetFromPlotPx={labelInsetFromPlot}
        />
      </div>

      <KtaaPlotLabelColumns plotBox={plotBox} style={traitGapBottom}>
        {columns.map((col, index) => (
          <div
            key={`${col.id}-bottom`}
            className={`${traitTitleClass} ${index < columns.length - 1 ? columnDividerClass : ''}`}
          >
            {col.bottomLabel}
          </div>
        ))}
      </KtaaPlotLabelColumns>

      <KtaaPlotLabelColumns
        plotBox={plotBox}
        className={compact ? 'px-0.5 pb-1 pt-0.5' : `pb-2 ${BOTTOM_TRAIT_TO_CODE_GAP}`}
      >
        {columns.map((col, index) => {
          const isA = col.id === 'A';
          return (
            <div
              key={`${col.id}-code`}
              className={`flex items-center justify-center ${
                index < columns.length - 1 ? columnDividerClass : ''
              }`}
            >
              <span
                className={`rounded border font-bold ${
                  compact
                    ? `px-1 py-px text-[9px] ${isA ? 'border-sky-500 text-sky-700' : 'border-red-400 text-red-600'}`
                    : `px-2 py-0.5 text-xs ${isA ? 'border-sky-500 text-sky-700' : 'border-red-400 text-red-600'}`
                }`}
              >
                {col.codeLabel}
                {col.okTag ? (
                  <span className={`ml-0.5 font-semibold ${compact ? 'text-[8px]' : 'text-[10px]'}`}>
                    ({col.okTag})
                  </span>
                ) : null}
              </span>
            </div>
          );
        })}
      </KtaaPlotLabelColumns>

      {!compact ? (
      <div className="mx-3 mb-4 space-y-3 rounded border border-sky-300 bg-sky-50/80 px-4 py-3 text-[11px] leading-relaxed text-gray-800 sm:text-xs">
        <p className="font-bold text-sky-900">점수가 그래프에 표시되는 방식</p>
        <ol className="list-decimal space-y-2 pl-4 text-gray-800">
          <li>
            <strong>응답 → 문항 점수</strong>: 전 문항 동일 5지선다(A 매우 그런 편이다=5 … E 거의
            아니다=1, C 보통이다=3). 선택값을 그대로 1~5점으로 합산(과거 6점 저장만 5점 환산). 이고
            10문항 합 <strong>10~50</strong>, 소수 합산 후 <strong>0.5 이상 반올림</strong>.
          </li>
          <li>
            <strong>막대 = 이고그램(CP·NP·A·FC·AC)</strong>: 척도마다 긍정 진술 5문항·부정 진술 5문항.{' '}
            <span className="inline-block h-2 w-3 rounded-sm align-middle" style={{ background: EGO_NEG_COLOR }} />{' '}
            <strong>주황(아래)</strong> = 부정 5문항 동의 점수 합(5~25),{' '}
            <span className="inline-block h-2 w-3 rounded-sm align-middle" style={{ background: EGO_POS_COLOR }} />{' '}
            <strong>하늘(위)</strong> = 긍정 5문항 동의 점수 합(5~25).{' '}
            <strong>긍정 %</strong> = 하늘 ÷ (하늘+주황)×100, <strong>부정 %</strong> = 100−긍정 %.
          </li>
          <li>
            <strong>배경색:</strong>{' '}
            <span
              className="inline-block h-2 w-3 rounded-sm border border-sky-200 align-middle"
              style={{ background: ZONE_SKY }}
            />{' '}
            ·{' '}
            <span className="inline-block h-2 w-3 rounded-sm border border-gray-200 align-middle bg-white" />{' '}
            ·{' '}
            <span
              className="inline-block h-2 w-3 rounded-sm border border-orange-200 align-middle"
              style={{ background: ZONE_APRICOT }}
            />
            . 배경은 <strong>0~23점 하늘</strong>, <strong>24~35점 흰</strong>, <strong>36~50점 살구</strong>입니다.
            좌측 눈금은 <strong>{ktaaYAxisTickLabelsForCopy()}</strong>점이며, 같은 높이에 회색 가로 실선이 있습니다.
            (29 눈금·선은 29.5점 높이)
            눈금 숫자 사이(6구간)에 <strong>단계 (243패턴)</strong> 형식(예: 3단계 (B-))으로 가로 한 줄 표시됩니다.
            막대·오케이 선은 <strong>23~29점</strong> 구간을 축의 <strong>23~29.5</strong> 높이에 맞춰 균등 배치합니다.
          </li>
        </ol>
        <p className="border-t border-sky-200 pt-2 text-gray-700">
          <span className="font-bold text-red-600">CP</span> (비판적·지배적 / 느슨함) ·{' '}
          <span className="font-bold text-red-600">NP</span> (과보호·헌신적 / 방임적) ·{' '}
          <span className="font-bold text-sky-700">A</span> (기계적·현실적 / 즉흥적) ·{' '}
          <span className="font-bold text-red-600">FC</span> (개구쟁이·개방적 / 폐쇄적) ·{' '}
          <span className="font-bold text-red-600">AC</span> (자기비하·의존적 / 독단적)
        </p>
      </div>
      ) : null}
    </div>
  );
}
