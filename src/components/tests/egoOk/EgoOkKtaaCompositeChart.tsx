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
  Pattern243PlusCode,
  PLUS243_CODE_LETTER_GAP_CLASS,
  Plus243LetterStageGlyph,
} from '@/components/tests/egoOk/Plus243Display';
import { formatPlain243PatternCaption } from '@/components/tests/egoOk/pattern243PlusLead';
import {
  LABEL_PLUS243_PATTERN,
  plus243RecommendedRawRange,
  type Pattern243Plus,
  type Plus243Tier,
} from '@/lib/egogram243Plus';
import {
  KTAA_GRAPH_ZONES,
  normalizeEgoOkGender,
  type EgoOkCompositeColumn,
  type EgoOkGender,
  type KtaaGraphZoneBounds,
} from '@/lib/egoOkScoring';
import {
  ComposedChart,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  ReferenceLine,
  Customized,
} from 'recharts';

/**
 * 리포트 탭 1·2·3(타당도·KTAA·종합 해석) 공통 판정 팔레트
 * emerald / yellow / red + indigo 셸
 */
const KTAA_VALIDITY_PALETTE = {
  emerald: '#34d399',
  yellow: '#facc15',
  red: '#ef4444',
  indigo: '#818cf8',
  indigoDeep: '#4f46e5',
  slatePanel: '#0f172a',
} as const;

const KTAA_INFographic = {
  charcoal: '#1e293b',
  charcoalMid: '#334155',
  goldenrod: KTAA_VALIDITY_PALETTE.yellow,
  goldenrodDeep: '#ca8a04',
  mint: KTAA_VALIDITY_PALETTE.emerald,
  mintDeep: '#059669',
  sky: '#38bdf8',
  skyDeep: '#0284c7',
  indigo: KTAA_VALIDITY_PALETTE.indigoDeep,
  indigoSoft: KTAA_VALIDITY_PALETTE.indigo,
} as const;

/** 이고 막대 — 단색 2분할 (그라데이션 없음) */
const EGO_NEG_COLOR = '#c27a1a';
const EGO_POS_COLOR = '#3b6ea8';
/** 오케이 그램 연결선·점 — 타당도 무효(빨강) 계열 */
const OK_LINE_COLOR = KTAA_VALIDITY_PALETTE.red;
/** 점 안쪽 — 순백 유지 */
const OK_DOT_INNER_FILL = '#ffffff';
/** 243+ 4~6단계 권장 구간 (합계 0~50 눈금) */
const PLUS243_RECOMMENDED_Y = plus243RecommendedRawRange();
const RECOMMENDED_LINE_COLOR = KTAA_INFographic.indigoSoft;

/** 243+ 권장구간 점선 — B4(−)·B6(+) 상·하한 */
const PLUS243_RECOMMENDED_TIER_LOWER: Plus243Tier = {
  letter: 'B',
  stage: 4,
  degree: 1,
  label: 'B−',
  digitLabel: 'B4',
  min: 24,
  max: 27,
};
const PLUS243_RECOMMENDED_TIER_UPPER: Plus243Tier = {
  letter: 'B',
  stage: 6,
  degree: 3,
  label: 'B+',
  digitLabel: 'B6',
  min: 33,
  max: 36,
};

type KtaaChartTone = 'light' | 'dark';

type KtaaChartTheme = {
  shell: string;
  header: string;
  title: string;
  legendMuted: string;
  legendChip: string;
  trait: string;
  traitCompact: string;
  divider: string;
  dividerCompact: string;
  codeBadge: string;
  footer: string;
  zone: { bottom: string; middle: string; top: string };
  /** C|B·B|A 구간 경계 — 희미한 가로선 */
  zoneBoundary: string;
  grid: string;
  axisTick: string;
  axisLine: string;
  frame: string;
  egoNeg: string;
  egoPos: string;
  /** 이고 막대 세로 그라데이션 (하단 부정 → 상단 긍정) */
  egoGrad: { bottom: string; warm: string; cool: string; top: string };
  egoBarTrack: string;
  /** 부정·긍정 경계 희미한 구분선 */
  egoSplitLine: string;
  egoBoxStroke: string;
  egoBoxFill: string;
  egoBoxText: string;
  ok: string;
  okBoxFill: string;
  okBoxText: string;
  /** 오케이 라인 점 속 채움(속 빈 원) */
  dotFill: string;
  dotStroke: string;
  segNegText: string;
  segNegStroke: string;
  segNegBg: string;
  segPosText: string;
  segPosStroke: string;
  segPosBg: string;
  recommended: string;
};

const KTAA_THEME_LIGHT: KtaaChartTheme = {
  shell:
    'overflow-hidden rounded-xl border border-slate-200/90 bg-white text-gray-900 shadow-[0_8px_30px_rgb(45_50_59_/_0.08)]',
  header:
    'border-b border-slate-100 bg-gradient-to-r from-[#eef9fe] via-white to-[#fff9ed] px-4 py-3',
  title: 'text-sm font-bold text-[#c98528] sm:text-base',
  legendMuted: 'text-slate-600',
  legendChip: 'rounded-md bg-slate-100/90 px-1.5 py-0.5 font-medium text-slate-700 ring-1 ring-slate-200/80',
  trait:
    'flex items-center justify-center px-0.5 text-center text-[10px] font-semibold leading-tight text-gray-700 sm:text-xs',
  traitCompact:
    'flex items-center justify-center px-px text-center text-[7px] font-semibold leading-[1.15] text-gray-700 sm:text-[8px]',
  divider: 'border-r-2 border-slate-500/80',
  dividerCompact: 'border-r border-slate-400/70',
  codeBadge: 'rounded border border-sky-500 font-bold',
  footer:
    'mx-4 mb-5 rounded-2xl border border-slate-200/80 bg-gradient-to-br from-[#f4fbff] via-white to-[#fffbf3] px-4 py-3.5 text-[11px] leading-relaxed text-slate-800 shadow-sm sm:text-xs',
  /** C·B·A — 은은한 색차 (구간 높이는 성별·척도별 컷) */
  zone: { bottom: '#e6ddd4', middle: '#dce4ec', top: '#e2dce8' },
  zoneBoundary: 'rgba(100, 116, 139, 0.38)',
  grid: '#e2e8f0',
  axisTick: '#475569',
  axisLine: '#94a3b8',
  frame: '#64748b',
  egoNeg: EGO_NEG_COLOR,
  egoPos: EGO_POS_COLOR,
  egoGrad: {
    bottom: '#f5e8d6',
    warm: '#ecc89a',
    cool: '#9fd0e8',
    top: '#b8e2f4',
  },
  egoBarTrack: 'rgb(45 50 59 / 0.12)',
  egoSplitLine: 'rgb(87 80 72 / 0.88)',
  egoBoxStroke: KTAA_INFographic.skyDeep,
  egoBoxFill: KTAA_INFographic.indigo,
  egoBoxText: '#ffffff',
  ok: OK_LINE_COLOR,
  okBoxFill: KTAA_INFographic.goldenrodDeep,
  okBoxText: '#ffffff',
  dotFill: OK_DOT_INNER_FILL,
  dotStroke: OK_LINE_COLOR,
  segNegText: '#78350f',
  segNegStroke: '#fffbeb',
  segNegBg: 'rgb(249 180 62 / 0.2)',
  segPosText: '#0c4a6e',
  segPosStroke: '#f0f9ff',
  segPosBg: 'rgb(92 201 245 / 0.2)',
  recommended: RECOMMENDED_LINE_COLOR,
};

/** 상담사 리포트 — 타당도·종합 해석과 동일 톤 */
const KTAA_THEME_DARK: KtaaChartTheme = {
  shell:
    'overflow-hidden rounded-xl border border-indigo-400/25 bg-indigo-500/10 text-slate-50',
  header: 'border-b border-white/15 bg-indigo-500/15 px-4 py-3 sm:px-5',
  title: 'text-base font-bold tracking-tight text-white sm:text-lg',
  legendMuted: 'text-slate-300',
  legendChip:
    'rounded-md bg-emerald-500/20 px-1.5 py-0.5 font-medium text-emerald-100 ring-1 ring-emerald-400/35',
  trait:
    'flex items-center justify-center px-0.5 text-center text-[10px] font-semibold leading-tight text-slate-100 sm:text-xs',
  traitCompact:
    'flex items-center justify-center px-px text-center text-[7px] font-semibold leading-[1.15] text-slate-100 sm:text-[8px]',
  divider: 'border-r-2 border-white/15',
  dividerCompact: 'border-r border-white/10',
  codeBadge:
    'rounded-md border border-indigo-300/40 bg-white/[0.06] font-bold text-indigo-200',
  footer:
    'mx-4 mb-5 rounded-xl border border-white/12 bg-black/25 px-4 py-3.5 text-[11px] leading-relaxed text-slate-200 sm:px-5 sm:text-xs',
  zone: {
    bottom: '#3a342e',
    middle: '#2a323d',
    top: '#35303a',
  },
  zoneBoundary: 'rgba(255, 255, 255, 0.14)',
  grid: 'rgb(255 255 255 / 0.08)',
  axisTick: '#e2e8f0',
  axisLine: 'rgb(148 163 184 / 0.45)',
  frame: 'rgb(129 140 248 / 0.35)',
  egoNeg: EGO_NEG_COLOR,
  egoPos: EGO_POS_COLOR,
  egoGrad: {
    bottom: EGO_NEG_COLOR,
    warm: EGO_NEG_COLOR,
    cool: EGO_POS_COLOR,
    top: EGO_POS_COLOR,
  },
  egoBarTrack: 'rgb(15 23 42 / 0.35)',
  egoSplitLine: 'transparent',
  egoBoxStroke: KTAA_VALIDITY_PALETTE.emerald,
  egoBoxFill: KTAA_VALIDITY_PALETTE.indigoDeep,
  egoBoxText: '#ffffff',
  ok: OK_LINE_COLOR,
  okBoxFill: '#b91c1c',
  okBoxText: '#ffffff',
  dotFill: OK_DOT_INNER_FILL,
  dotStroke: OK_LINE_COLOR,
  segNegText: '#fff7ed',
  segNegStroke: '#7c2d12',
  segNegBg: 'rgb(194 122 26 / 0.35)',
  segPosText: '#eff6ff',
  segPosStroke: '#1e3a5f',
  segPosBg: 'rgb(59 110 168 / 0.35)',
  recommended: KTAA_VALIDITY_PALETTE.emerald,
};

function ktaaChartTheme(tone: KtaaChartTone): KtaaChartTheme {
  return tone === 'dark' ? KTAA_THEME_DARK : KTAA_THEME_LIGHT;
}
function CompositeChartRecommendedLegend({
  theme,
  tone,
  pattern243Plus,
  pattern243Code = '',
}: {
  theme: KtaaChartTheme;
  tone: KtaaChartTone;
  pattern243Plus?: Pattern243Plus;
  /** 243패턴(3단계 A/B/C) — 243+ 뒤 괄호 표기 */
  pattern243Code?: string;
}) {
  const dark = tone === 'dark';
  const row = 'flex flex-wrap items-center gap-x-2.5 gap-y-1';
  const rowBullet = dark
    ? 'text-[11px] font-bold text-emerald-400'
    : 'text-[11px] font-bold text-indigo-600';
  const colon = dark ? 'text-slate-400' : 'text-slate-400';
  const sentenceTitle = dark
    ? 'text-[13px] font-medium leading-relaxed text-slate-100'
    : 'text-[13px] font-medium leading-relaxed text-slate-800';
  const sentenceBody = dark
    ? 'text-[13px] font-normal leading-relaxed text-slate-100'
    : 'text-[13px] font-normal leading-relaxed text-slate-800';
  const plusValueWrap = dark
    ? 'inline-flex min-h-[1.625rem] items-center justify-center rounded-md bg-white/10 px-2.5 py-1 ring-1 ring-white/15'
    : 'inline-flex min-h-[1.625rem] items-center justify-center rounded-md bg-slate-100/90 px-2.5 py-1 ring-1 ring-slate-300/80';
  const plusLetter = dark
    ? 'text-[13px] font-bold leading-none tracking-[0.07em] text-white'
    : 'text-[13px] font-bold leading-none tracking-[0.07em] text-slate-900';
  const plain243Caption = dark
    ? 'text-[11px] font-normal tracking-wide text-slate-500'
    : 'text-[11px] font-normal tracking-wide text-slate-500';
  return (
    <div className={`space-y-2.5 ${theme.legendMuted}`}>
      <p className={row}>
        <span className={`w-3 shrink-0 text-center leading-none ${rowBullet}`} aria-hidden>
          ▸
        </span>
        <span className={sentenceTitle}>{LABEL_PLUS243_PATTERN}</span>
        <span className={colon}>:</span>
        {pattern243Plus ? (
          <span className="inline-flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
            <span className={plusValueWrap}>
              <Pattern243PlusCode
                plus={pattern243Plus}
                exponentSize="sm"
                colorLetterByStage
                letterClassName={plusLetter}
                exponentOnDarkPanel={dark}
                letterAlign="center"
                className="translate-y-0.5"
              />
            </span>
            {pattern243Code.trim() ? (
              <span className={plain243Caption}>{formatPlain243PatternCaption(pattern243Code)}</span>
            ) : null}
          </span>
        ) : (
          <span className={colon}>—</span>
        )}
      </p>
      <p className={row}>
        <span className={`w-3 shrink-0 text-center leading-none ${rowBullet}`} aria-hidden>
          ▸
        </span>
        <span
          className="inline-block w-8 shrink-0"
          style={{ borderBottom: `2px dashed ${theme.recommended}` }}
          aria-hidden
        />
        <span className={`inline-flex flex-wrap items-baseline gap-x-1 gap-y-1 ${sentenceBody}`}>
          <span>점선은 {LABEL_PLUS243_PATTERN}의 권장구간</span>
          <span
            className={`inline-flex items-baseline gap-x-0.5 ${PLUS243_CODE_LETTER_GAP_CLASS}`}
            aria-label={`B 마이너스부터 B 플러스까지 ${PLUS243_RECOMMENDED_Y.min}에서 ${PLUS243_RECOMMENDED_Y.max}`}
          >
            <Plus243LetterStageGlyph
              tier={PLUS243_RECOMMENDED_TIER_LOWER}
              exponentSize="sm"
              colorLetterByStage
              letterClassName={plusLetter}
              exponentOnDarkPanel={dark}
            />
            <span className="px-0.5 font-medium text-slate-400">~</span>
            <Plus243LetterStageGlyph
              tier={PLUS243_RECOMMENDED_TIER_UPPER}
              exponentSize="sm"
              colorLetterByStage
              letterClassName={plusLetter}
              exponentOnDarkPanel={dark}
            />
          </span>
          <span>
            ({PLUS243_RECOMMENDED_Y.min} ~ {PLUS243_RECOMMENDED_Y.max}) 입니다.
          </span>
        </span>
      </p>
    </div>
  );
}
function isClientGenderProvided(genderInput: string | undefined): boolean {
  const g = (genderInput ?? '').trim();
  return g.length > 0 && g !== '—' && g !== '-';
}

/** 플롯만 80% — 상·하 척도 HTML 라벨(`KtaaPlotLabelColumns`) 높이는 유지 */
const CHART_PLOT_HEIGHT_PX = Math.round(680 * (2 / 3) * 1.2 * 0.8);
const CHART_PLOT_HEIGHT_COMPACT_PX = 168;

const Y_TICKS = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50];
const Y_TICKS_COMPACT = [0, 10, 20, 30, 40, 50];

const COLUMN_ORDER = ['CP', 'NP', 'A', 'FC', 'AC'] as const;

const Y_AXIS_WIDTH = 30;
/** 플롯 상·하 대칭 (이고 합계 라벨·척도명 간격) */
const CHART_EDGE_MARGIN = 8;
/** Y축 눈금 열 + 오른쪽 여백을 비슷하게 */
const CHART_SIDE_GUTTER = 32;
const CHART_MARGIN = {
  top: CHART_EDGE_MARGIN,
  right: CHART_SIDE_GUTTER,
  left: CHART_EDGE_MARGIN,
  bottom: CHART_EDGE_MARGIN,
};

/** 상·하 척도명 ↔ 플롯 테두리 HTML 간격 (동일 px) */
const TRAIT_LABEL_PLOT_GAP_PX = 6;
const TRAIT_LABEL_PLOT_GAP_TOP = { paddingBottom: TRAIT_LABEL_PLOT_GAP_PX };
const TRAIT_LABEL_PLOT_GAP_BOTTOM = { paddingTop: TRAIT_LABEL_PLOT_GAP_PX };
const BOTTOM_TRAIT_TO_CODE_GAP = 'pt-2.5';
/** 하단 footer(mb-5)와 맞춤 — 상단 척도명(비판적·과보호 등) 위 여백 */
const TOP_TRAIT_LABEL_OUTER_GAP = 'pt-5';

type KtaaPlotBox = { left: number; top: number; width: number; height: number };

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
  const fallbackLeft = CHART_MARGIN.left + Y_AXIS_WIDTH;
  const fallbackRight = CHART_MARGIN.right;
  const fallbackWidth = `calc(100% - ${fallbackLeft + fallbackRight}px)`;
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

function ktaaZoneRects(
  x: number,
  w: number,
  band: KtaaGraphZoneBounds,
  colors: KtaaChartTheme['zone'],
  scale: YScale,
  keyPrefix: string,
) {
  const yBand = (from: number, to: number, fill: string, key: string) => {
    const y1 = scale(from);
    const y2 = scale(to);
    const y = Math.min(y1, y2);
    const h = Math.abs(y2 - y1);
    return <rect key={key} x={x} y={y} width={w} height={h} fill={fill} />;
  };
  return [
    yBand(0, band.redTop, colors.bottom, `${keyPrefix}-c`),
    yBand(band.redTop, band.whiteTop, colors.middle, `${keyPrefix}-b`),
    yBand(band.whiteTop, 50, colors.top, `${keyPrefix}-a`),
  ];
}

function ktaaZoneBoundaryLines(
  x: number,
  w: number,
  band: KtaaGraphZoneBounds,
  scale: YScale,
  stroke: string,
  keyPrefix: string,
) {
  const yLine = (yVal: number, key: string) => {
    const y = scale(yVal);
    return (
      <line
        key={key}
        x1={x}
        x2={x + w}
        y1={y}
        y2={y}
        stroke={stroke}
        strokeWidth={1}
        vectorEffect="non-scaling-stroke"
      />
    );
  };
  return [yLine(band.redTop, `${keyPrefix}-cb`), yLine(band.whiteTop, `${keyPrefix}-ba`)];
}

/** 내담자 성별 기준: 열 전체 동일 색·동일 C/B/A 구간 높이(남 또는 여 컷) */
function createKtaaPlotBackground(displayGender: EgoOkGender, theme: KtaaChartTheme) {
  return function KtaaPlotBackground(props: PlotBackgroundProps) {
    const { offset, yAxisMap } = props;
    if (!offset?.width || !yAxisMap) return null;
    const scale = Object.values(yAxisMap)[0]?.scale;
    if (!scale) return null;

    const { left, top, width, height } = offset;
    const colW = width / COLUMN_ORDER.length;
    const clipId = 'ktaa-plot-clip';
    const zoneBands = KTAA_GRAPH_ZONES[displayGender];

    return (
      <g>
        <defs>
          <clipPath id={clipId}>
            <rect x={left} y={top} width={width} height={height} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          {COLUMN_ORDER.map((code, i) => {
            const xCol = left + i * colW;
            return (
              <g key={code}>
                {ktaaZoneRects(
                  xCol,
                  colW,
                  zoneBands[code],
                  theme.zone,
                  scale,
                  `${code}-zones`,
                )}
                {ktaaZoneBoundaryLines(
                  xCol,
                  colW,
                  zoneBands[code],
                  scale,
                  theme.zoneBoundary,
                  `${code}-zone-line`,
                )}
              </g>
            );
          })}
        {[1, 2, 3, 4].map((k) => (
          <line
            key={`col-${k}`}
            x1={left + k * colW}
            y1={top}
            x2={left + k * colW}
            y2={top + height}
            stroke={theme.frame}
            strokeWidth={1}
          />
        ))}
        </g>
      </g>
    );
  };
}

function createKtaaPlotFrameBorder(theme: KtaaChartTheme) {
  return function KtaaPlotFrameBorder(props: {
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
        stroke={theme.frame}
        strokeWidth={1}
        shapeRendering="crispEdges"
      />
    );
  };
}

type ChartRow = EgoOkCompositeColumn & {
  xLabel: string;
  /** CP·NP 구간만 (A 미연결) */
  okLineCpNp: number | null;
  /** FC·AC 구간만 */
  okLineFcAc: number | null;
};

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

const SEG_LABEL_TEXT_H = 16;
const SEG_LABEL_PAD_X = 5;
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
  const cyBarTop = yScale(row.egoTotal);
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
  const cyOk = yScale(ok);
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
  boxFill,
  strokeWidth = 1.5,
}: {
  rect: SumLabelRect;
  value: number;
  stroke: string;
  fill: string;
  boxFill: string;
  strokeWidth?: number;
}) {
  return (
    <g>
      <rect
        x={rect.x}
        y={rect.y}
        width={rect.w}
        height={SUM_LABEL_BOX_H}
        rx={5}
        fill={boxFill}
        stroke={stroke}
        strokeWidth={strokeWidth}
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

function createKtaaOkEgoSumLabels(chartData: ChartRow[], theme: KtaaChartTheme) {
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
                stroke={theme.egoBoxStroke}
                fill={theme.egoBoxText}
                boxFill={theme.egoBoxFill}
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
                stroke={theme.ok}
                fill={theme.okBoxText}
                boxFill={theme.okBoxFill}
                strokeWidth={1}
              />
              <SumLabelBox
                rect={layout.egoRect}
                value={row.egoTotal}
                stroke={theme.egoBoxStroke}
                fill={theme.egoBoxText}
                boxFill={theme.egoBoxFill}
              />
            </g>
          );
        })}
      </g>
    );
  };
}

/** 막대·오케이 점 동일 열 중심 (Recharts Line X와 어긋나는 문제 방지) */
function ktaaColumnLayout(
  plotLeft: number,
  plotWidth: number,
  colIndex: number,
  barSize: number,
): { cx: number; barW: number; x: number } {
  const colW = plotWidth / COLUMN_ORDER.length;
  const cx = plotLeft + colIndex * colW + colW / 2;
  const barW = Math.min(barSize, colW * 0.78);
  return { cx, barW, x: cx - barW / 2 };
}

function createKtaaOkGramOverlay(chartData: ChartRow[], theme: KtaaChartTheme, barSize: number, compact: boolean) {
  const strokeW = compact ? 2 : 3;

  return function KtaaOkGramOverlay(props: PlotBackgroundProps) {
    const { offset, yAxisMap } = props;
    if (!offset?.width || !yAxisMap) return null;
    const yScale = Object.values(yAxisMap)[0]?.scale;
    if (!yScale) return null;

    const { left, width } = offset;

    const segment = (ids: readonly ('CP' | 'NP' | 'A' | 'FC' | 'AC')[], valueKey: 'okLineCpNp' | 'okLineFcAc') => {
      const pts: { cx: number; cy: number }[] = [];
      for (const id of ids) {
        const row = chartData.find((r) => r.id === id);
        const v = row?.[valueKey];
        if (row == null || v == null) continue;
        const colIndex = COLUMN_ORDER.indexOf(id);
        if (colIndex < 0) continue;
        const { cx } = ktaaColumnLayout(left, width, colIndex, barSize);
        pts.push({ cx, cy: yScale(v) });
      }
      return pts;
    };

    const cpNp = segment(['CP', 'NP'], 'okLineCpNp');
    const fcAc = segment(['FC', 'AC'], 'okLineFcAc');

    const polyline = (pts: { cx: number; cy: number }[], key: string) =>
      pts.length >= 2 ? (
        <polyline
          key={key}
          points={pts.map((p) => `${p.cx},${p.cy}`).join(' ')}
          fill="none"
          stroke={theme.ok}
          strokeWidth={strokeW}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      ) : null;

    const dots = (pts: { cx: number; cy: number }[], keyPrefix: string) =>
      pts.map((p, i) => (
        <circle
          key={`${keyPrefix}-dot-${i}`}
          cx={p.cx}
          cy={p.cy}
          r={OK_DOT_R}
          fill={theme.dotFill}
          stroke={theme.ok}
          strokeWidth={2.5}
        />
      ));

    return (
      <g>
        {polyline(cpNp, 'ok-cp-np')}
        {polyline(fcAc, 'ok-fc-ac')}
        {dots(cpNp, 'ok-cp-np')}
        {dots(fcAc, 'ok-fc-ac')}
      </g>
    );
  };
}

function createKtaaEgoSolidBars(chartData: ChartRow[], theme: KtaaChartTheme, barSize: number) {
  const barRx = 5;

  return function KtaaEgoSolidBars(props: PlotBackgroundProps) {
    const { offset, yAxisMap } = props;
    if (!offset?.width || !yAxisMap) return null;
    const yScale = Object.values(yAxisMap)[0]?.scale;
    if (!yScale) return null;

    const { left, width } = offset;
    const yBase = yScale(0);

    return (
      <g>
        {chartData.map((row) => {
          if (row.egoTotal <= 0) return null;
          const colIndex = COLUMN_ORDER.indexOf(row.id);
          if (colIndex < 0) return null;
          const { barW, x } = ktaaColumnLayout(left, width, colIndex, barSize);
          const yTop = yScale(row.egoTotal);
          const hTotal = Math.max(0, yBase - yTop);
          if (hTotal < 1) return null;
          const ySplit = yScale(row.egoNegative);
          const hNeg = Math.max(0, yBase - ySplit);
          const hPos = Math.max(0, ySplit - yTop);
          const hasNeg = row.egoNegative > 0 && hNeg >= 0.5;
          const hasPos = row.egoPositive > 0 && hPos >= 0.5;
          const onlyOne = hasNeg !== hasPos;

          return (
            <g key={`ego-bar-${row.id}`}>
              <rect
                x={x}
                y={yTop}
                width={barW}
                height={hTotal}
                rx={barRx}
                fill={theme.egoBarTrack}
                opacity={0.45}
              />
              {hasNeg ? (
                <rect
                  x={x}
                  y={ySplit}
                  width={barW}
                  height={hNeg}
                  rx={onlyOne ? barRx : 0}
                  ry={onlyOne ? barRx : 0}
                  fill={theme.egoNeg}
                  opacity={0.92}
                />
              ) : null}
              {hasPos ? (
                <rect
                  x={x}
                  y={yTop}
                  width={barW}
                  height={hPos}
                  rx={barRx}
                  ry={hasNeg ? 0 : barRx}
                  fill={theme.egoPos}
                  opacity={0.92}
                />
              ) : null}
            </g>
          );
        })}
      </g>
    );
  };
}

function createKtaaEgoSegmentLabels(chartData: ChartRow[], theme: KtaaChartTheme) {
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

          const y0 = yScale(0);
          const yNeg = yScale(row.egoNegative);
          const yTotal = yScale(row.egoTotal);
          const segments: { key: string; value: number; segTop: number; segBottom: number }[] = [];
          if (row.egoNegative > 0 && y0 - yNeg >= 14) {
            segments.push({
              key: 'neg',
              value: row.egoNegative,
              segTop: yNeg,
              segBottom: y0,
            });
          }
          if (row.egoPositive > 0 && yNeg - yTotal >= 14) {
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

            const isNeg = seg.key === 'neg';
            const textFill = isNeg ? theme.segNegText : theme.segPosText;
            const textStroke = isNeg ? theme.segNegStroke : theme.segPosStroke;
            const bgFill = isNeg ? theme.segNegBg : theme.segPosBg;
            const labelW = Math.max(22, String(seg.value).length * 8 + SEG_LABEL_PAD_X * 2);
            const bgH = SEG_LABEL_TEXT_H + 4;
            const bgY = labelY - bgH / 2 - 1;

            return (
              <g key={`${row.id}-${seg.key}`}>
                <rect
                  x={cx - labelW / 2}
                  y={bgY}
                  width={labelW}
                  height={bgH}
                  rx={4}
                  fill={bgFill}
                />
                <text
                  x={cx}
                  y={labelY + 4}
                  textAnchor="middle"
                  fill={textFill}
                  fontSize={12}
                  fontWeight={800}
                  stroke={textStroke}
                  strokeWidth={0.35}
                  paintOrder="stroke"
                >
                  {seg.value}
                </text>
              </g>
            );
          });
        })}
      </g>
    );
  };
}

export default function EgoOkKtaaCompositeChart({
  columns,
  gender: genderInput,
  compact = false,
  tone,
  pattern243Plus,
  pattern243Code,
  showHeader = true,
}: {
  columns: EgoOkCompositeColumn[];
  /** 내담자 성별 — 배경 구간 높이(C/B/A 컷); 색상은 남/여 동일 */
  gender?: string;
  /** 종합 요약 등 — 축소 KTAA 종합 그래프 */
  compact?: boolean;
  /** 전체 결과 탭은 어두운 배경이 기본. 요약 카드(compact)만 밝은 배경 */
  tone?: KtaaChartTone;
  /** 분홍 점선 안내 앞에 표시할 243+ 유형 */
  pattern243Plus?: Pattern243Plus;
  /** 243패턴(3단계) — 243+ 옆 괄호 */
  pattern243Code?: string;
  /** 상단 KTAA 제목 영역 (탭 헤더와 겹치면 false) */
  showHeader?: boolean;
}) {
  const chartTone: KtaaChartTone = tone ?? (compact ? 'light' : 'dark');
  const theme = ktaaChartTheme(chartTone);
  const shellClass =
    !compact && !showHeader && chartTone === 'dark'
      ? 'overflow-hidden rounded-xl border border-white/12 bg-black/25 text-slate-50'
      : theme.shell;
  const plotHeightPx = compact ? CHART_PLOT_HEIGHT_COMPACT_PX : CHART_PLOT_HEIGHT_PX;
  const yAxisWidth = compact ? 22 : Y_AXIS_WIDTH;
  const chartMargin = compact
    ? { top: 4, right: 20, left: 4, bottom: 4 }
    : CHART_MARGIN;
  const barSize = compact ? 20 : 52;
  const yTicks = compact ? Y_TICKS_COMPACT : Y_TICKS;
  const columnDividerClass = compact ? theme.dividerCompact : theme.divider;
  const traitTitleClass = compact ? theme.traitCompact : theme.trait;
  const traitGapTop = compact ? { paddingBottom: 2 } : TRAIT_LABEL_PLOT_GAP_TOP;
  const traitGapBottom = compact ? { paddingTop: 2 } : TRAIT_LABEL_PLOT_GAP_BOTTOM;
  const genderProvided = isClientGenderProvided(genderInput);
  const backgroundGender: EgoOkGender = genderProvided
    ? normalizeEgoOkGender(genderInput)
    : 'male';

  const PlotBackgroundLayer = useMemo(
    () => createKtaaPlotBackground(backgroundGender, theme),
    [backgroundGender, theme],
  );
  const PlotFrameLayer = useMemo(() => createKtaaPlotFrameBorder(theme), [theme]);
  const recommendedLine = {
    stroke: theme.recommended,
    strokeDasharray: '7 5',
    strokeWidth: 1.75,
    strokeOpacity: 0.95,
    ifOverflow: 'extendDomain' as const,
  };

  const data: ChartRow[] = columns.map((col) => ({
    ...col,
    xLabel: col.codeLabel,
    okLineCpNp: col.id === 'CP' || col.id === 'NP' ? col.okLine : null,
    okLineFcAc: col.id === 'FC' || col.id === 'AC' ? col.okLine : null,
  }));

  const EgoSolidBarsLayer = useMemo(
    () => createKtaaEgoSolidBars(data, theme, barSize),
    [data, theme, barSize],
  );
  const OkGramOverlayLayer = useMemo(
    () => createKtaaOkGramOverlay(data, theme, barSize, compact),
    [data, theme, barSize, compact],
  );
  const OkEgoSumLabelsLayer = useMemo(() => createKtaaOkEgoSumLabels(data, theme), [data, theme]);
  const EgoSegmentLabelsLayer = useMemo(() => createKtaaEgoSegmentLabels(data, theme), [data, theme]);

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
    <div className={compact ? 'overflow-hidden rounded-lg bg-white text-gray-900 ring-1 ring-slate-200/80' : shellClass}>
      {!compact && showHeader ? (
        <div className={`${theme.header} mb-4`}>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-300/90">KTAA 종합</p>
          <p className={`${theme.title} mt-1`}>이고-오케이 그램 (Ego-Ok Gram) 결과 그래프</p>
        </div>
      ) : null}

      <KtaaPlotLabelColumns
        plotBox={plotBox}
        style={traitGapTop}
        className={compact ? undefined : TOP_TRAIT_LABEL_OUTER_GAP}
      >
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
            <ReferenceLine y={PLUS243_RECOMMENDED_Y.min} {...recommendedLine} />
            <ReferenceLine y={PLUS243_RECOMMENDED_Y.max} {...recommendedLine} />
            <CartesianGrid stroke={theme.grid} strokeDasharray="0" vertical horizontal fillOpacity={0} />
            <YAxis
              domain={[0, 50]}
              allowDataOverflow
              padding={{ top: 0, bottom: 0 }}
              ticks={yTicks}
              tick={{ fill: theme.axisTick, fontSize: compact ? 8 : 11, fontWeight: 600 }}
              axisLine={false}
              tickLine={false}
              width={yAxisWidth}
            />
            <XAxis
              dataKey="xLabel"
              hide
              height={0}
              padding={{ left: 0, right: 0 }}
            />
            <Customized component={EgoSolidBarsLayer} />
            <Customized component={OkGramOverlayLayer} />
            <Customized component={PlotFrameLayer} />
            <Customized component={OkEgoSumLabelsLayer} />
            <Customized component={EgoSegmentLabelsLayer} />
            <Customized
              component={(props: { offset?: { left: number; top: number; width: number; height: number } }) => (
                <KtaaPlotLayoutReporter offset={props.offset} onPlotBox={handlePlotBox} />
              )}
            />
          </ComposedChart>
        </ResponsiveContainer>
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
        {columns.map((col, index) => (
          <div
            key={`${col.id}-code`}
            className={`flex items-center justify-center ${
              index < columns.length - 1 ? columnDividerClass : ''
            }`}
          >
            <span
              className={`${theme.codeBadge} ${compact ? 'px-1 py-px text-[9px]' : 'px-2 py-0.5 text-xs'}`}
            >
              <span style={{ color: theme.egoBoxStroke }}>{col.codeLabel}</span>
              {col.okTag ? (
                <span
                  className={`ml-0.5 font-semibold ${compact ? 'text-[8px]' : 'text-[10px]'}`}
                  style={{ color: theme.ok }}
                >
                  ({col.okTag})
                </span>
              ) : null}
            </span>
          </div>
        ))}
      </KtaaPlotLabelColumns>

      {!compact ? (
      <div className={theme.footer}>
        <CompositeChartRecommendedLegend
          theme={theme}
          tone={chartTone}
          pattern243Plus={pattern243Plus}
          pattern243Code={pattern243Code}
        />
      </div>
      ) : null}
    </div>
  );
}
