'use client';

import type { EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';
import {
  EGO_SCALE_PATTERN_ORDER,
  plus243RecommendedRawRange,
  rawScoreToPlus243Tier,
} from '@/lib/egogram243Plus';
import { Plus243LetterStageGlyph } from '@/components/tests/egoOk/Plus243Display';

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
              className={`mt-0.5 inline-flex items-baseline leading-none ${scale.on ? 'text-[#1d4ed8]/90' : 'text-slate-500'}`}
              title={scale.tier.label}
            >
              <span className="text-[10px] font-bold">(</span>
              <Plus243LetterStageGlyph
                tier={scale.tier}
                colorLetterByStage
                exponentSize="sm"
                className="text-[11px]"
                letterClassName="!text-[11px] font-bold leading-none"
              />
              <span className="text-[10px] font-bold">)</span>
            </span>
          </div>
        ))}
      </div>
      <div className="relative mt-1.5 h-[5.5rem]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 rounded-sm bg-emerald-700/10"
          style={{ bottom: low, height: `calc(${high} - ${low})` }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 border-t border-dashed border-emerald-800/40"
          style={{ bottom: high }}
          title={`권장 상한 ${band.max}`}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 border-t border-dashed border-emerald-800/40"
          style={{ bottom: low }}
          title={`권장 하한 ${band.min}`}
        />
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
      </div>
      <div className="mt-1.5 flex justify-between">
        {scales.map((scale) => (
          <span
            key={`${scale.id}-name`}
            className={`w-10 text-center text-xs font-bold ${scale.on ? 'text-slate-800' : 'text-slate-500'}`}
          >
            {scale.id}
          </span>
        ))}
      </div>
      <p className="mt-1.5 text-center text-[10px] leading-tight text-slate-600">점선 구간은 권장 구간입니다.</p>
    </div>
  );
}