'use client';

import type { EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';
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
import { plus243StageDigitColorOnLight } from '@/lib/egogram243Plus';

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
            className="grid shrink-0 place-items-center overflow-hidden rounded-sm shadow-sm"
            style={{
              width: cell,
              height: cell,
              backgroundColor: PLUS243_EGO_PATTERN_BG[scale.id],
            }}
            title={`${scale.id} ${scale.tier.label}`}
          >
            <div
              className="flex max-h-full max-w-full items-center justify-center leading-none"
              style={{ fontSize: 'calc(1.75rem * 0.78)' }}
            >
              <Plus243LetterStageGlyph
                tier={scale.tier}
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

export function Plus243FocusChart({
  egogram,
  focusIds,
  uniform = false,
}: {
  egogram: EgoOkScaleScore[];
  focusIds: readonly EgoScaleId[];
  uniform?: boolean;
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
      <div className="flex justify-between">
        {scales.map((scale) => (
          <div key={`${scale.id}-score`} className="flex w-10 shrink-0 flex-col items-center">
            <span
              className={`text-[13px] font-bold tabular-nums leading-none ${scale.on ? 'text-[#1d4ed8]' : 'text-slate-800'}`}
            >
              {scale.raw}
            </span>
            <span
              className="mt-1 inline-flex items-center justify-center rounded-md border border-slate-500/35 bg-white px-1 py-0.5 shadow-sm"
              title={scale.tier.label}
              style={{ borderColor: `${plus243StageDigitColorOnLight(scale.tier.stage)}55` }}
            >
              <span className="text-[12px] font-bold text-slate-600">(</span>
              <Plus243LetterStageGlyph
                tier={scale.tier}
                colorLetterByStage
                onLightPanel
                exponentSize="md"
                className="text-[15px]"
                letterClassName="!text-[15px] font-bold leading-none"
              />
              <span className="text-[12px] font-bold text-slate-600">)</span>
            </span>
          </div>
        ))}
      </div>
      <div className="relative mt-1.5 h-[5.5rem]">
        <div className="relative z-[1] flex h-full items-end justify-between">
          {scales.map((scale) => {
            const height = Math.max(12, Math.round((Math.min(max, Math.max(0, scale.raw)) / max) * plot));
            return (
              <div key={scale.id} className="flex h-full w-10 items-end justify-center">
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
      <div className="mt-1.5 flex justify-between">
        {scales.map((scale) => (
          <span
            key={`${scale.id}-name`}
            className="w-10 text-center text-xs font-bold"
            style={{ color: scale.on ? PLUS243_EGO_ID_COLOR_ON_LIGHT[scale.id] : '#64748b' }}
          >
            {scale.id}
          </span>
        ))}
      </div>
      <p className="mt-1.5 text-center text-[10px] leading-tight text-slate-600">
        <span className="font-semibold text-orange-600">주황 점선</span> 안이{' '}
        <span className="font-semibold text-emerald-600">권장 구간</span>입니다.
      </p>
    </div>
  );
}