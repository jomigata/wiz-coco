'use client';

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

const FOCUS_CHART_OK_STROKE = '#fb923c';
const FOCUS_CHART_OK_FILL = '#ea580c';
const EGO_TO_OK_LINE: Record<EgoScaleId, OkScaleId | null> = {
  CP: 'U-',
  NP: 'U+',
  A: null,
  FC: 'I+',
  AC: 'I-',
};

/** 5열 grid — 열 중심 X (viewBox 0~100, 10·30·50·70·90%) */
const FOCUS_CHART_COL_CX = [10, 30, 50, 70, 90] as const;
const FOCUS_CHART_VIEW_W = 100;

function okRawForEgoColumn(
  egoId: EgoScaleId,
  okgram: readonly { id: OkScaleId; raw: number }[],
): number | null {
  const okId = EGO_TO_OK_LINE[egoId];
  if (!okId) return null;
  return okgram.find((s) => s.id === okId)?.raw ?? null;
}

function Plus243FocusOkLineOverlay({
  scales,
  okgram,
  plotH,
}: {
  scales: readonly { id: EgoScaleId }[];
  okgram: readonly { id: OkScaleId; raw: number }[];
  plotH: number;
}) {
  const max = 50;
  const points = scales.flatMap((scale, index) => {
    const okRaw = okRawForEgoColumn(scale.id, okgram);
    if (okRaw == null) return [];
    const clamped = Math.min(max, Math.max(0, okRaw));
    const cy = plotH - (clamped / max) * plotH;
    return [{ id: scale.id, cx: FOCUS_CHART_COL_CX[index]!, cy, okRaw }];
  });
  if (points.length === 0) return null;

  const byId = Object.fromEntries(points.map((p) => [p.id, p])) as Partial<
    Record<EgoScaleId, (typeof points)[0]>
  >;

  const segments: [EgoScaleId, EgoScaleId][] = [
    ['CP', 'NP'],
    ['FC', 'AC'],
  ];

  return (
    <svg
      className="pointer-events-none absolute inset-0 z-[3] h-full w-full"
      viewBox={`0 0 ${FOCUS_CHART_VIEW_W} ${plotH}`}
      preserveAspectRatio="none"
      aria-hidden
    >
      {segments.map(([a, b]) => {
        const pa = byId[a];
        const pb = byId[b];
        if (!pa || !pb) return null;
        return (
          <line
            key={`${a}-${b}`}
            x1={pa.cx}
            y1={pa.cy}
            x2={pb.cx}
            y2={pb.cy}
            stroke={FOCUS_CHART_OK_STROKE}
            strokeWidth={2.2}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        );
      })}
      {points.map((p) => {
        const dotR = 5;
        const labelW = 22;
        const labelH = 13;
        const labelY = p.cy + dotR + 3;
        return (
          <g key={p.id}>
            <circle
              cx={p.cx}
              cy={p.cy}
              r={dotR}
              fill="#ffffff"
              stroke={FOCUS_CHART_OK_STROKE}
              strokeWidth={2.2}
              vectorEffect="non-scaling-stroke"
            />
            <rect
              x={p.cx - labelW / 2}
              y={labelY}
              width={labelW}
              height={labelH}
              rx={3}
              fill="#ffffff"
              stroke={FOCUS_CHART_OK_STROKE}
              strokeWidth={1.25}
              vectorEffect="non-scaling-stroke"
            />
            <text
              x={p.cx}
              y={labelY + labelH / 2 + 3}
              textAnchor="middle"
              fill={FOCUS_CHART_OK_FILL}
              fontSize={8.5}
              fontWeight={700}
            >
              {p.okRaw}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function Plus243FocusChart({
  egogram,
  focusIds,
  uniform = false,
  okgram,
}: {
  egogram: EgoOkScaleScore[];
  focusIds: readonly EgoScaleId[];
  uniform?: boolean;
  /** 있으면 KTAA 종합 그래프처럼 CP–NP · FC–AC 오케이 선·점수 표시 */
  okgram?: readonly { id: OkScaleId; raw: number }[];
}) {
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
  return (
    <div className="w-[16.75rem] max-w-full shrink-0 rounded-2xl border border-slate-400/70 bg-[#cfd6e3] px-3 pb-2.5 pt-2.5 text-slate-800 shadow-sm">
      <div className="grid grid-cols-5">
        {scales.map((scale) => (
          <div key={`${scale.id}-score`} className="flex flex-col items-center justify-center">
            <span
              className={`text-[11px] font-bold tabular-nums leading-none ${scale.on ? 'text-[#1d4ed8]' : 'text-slate-800'}`}
              title={scale.tier.label}
            >
              {scale.raw}
            </span>
          </div>
        ))}
      </div>
      <div className="relative mt-1.5 h-[5.5rem]">
        <div className="relative z-[1] grid h-full grid-cols-5 items-end">
          {scales.map((scale) => {
            const height = Math.max(12, Math.round((Math.min(max, Math.max(0, scale.raw)) / max) * plot));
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
                </div>
              </div>
            );
          })}
        </div>
        {okgram && okgram.length > 0 ? (
          <Plus243FocusOkLineOverlay scales={scales} okgram={okgram} plotH={plot} />
        ) : null}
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
              fill="rgba(249, 115, 22, 0.18)"
              stroke="rgba(249, 115, 22, 0.88)"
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
        {okgram && okgram.length > 0 ? (
          <>
            <span className="font-semibold text-orange-600">주황 선·숫자</span> 오케이그램 ·{' '}
          </>
        ) : null}
        <span className="font-semibold text-orange-600">주황 점선</span> 안이{' '}
        <span className="font-semibold text-emerald-600">권장 구간</span>입니다.
      </p>
    </div>
  );
}