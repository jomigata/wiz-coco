'use client';

import EgoOkMindCrewStage from '@/components/tests/egoOk/EgoOkMindCrewStage';
import { HIDDEN_TRAIT_OVERLAY } from '@/lib/egoOkFourMoodVisualTags';
import {
  buildFourMoodCards,
  FOUR_MOODS_DISCLAIMER,
  FOUR_MOODS_SECTION_SUBTITLE,
  FOUR_MOODS_SECTION_TITLE,
  type FourMoodCard,
} from '@/lib/egoOkFourMoodScenes';
import type { EgoOkReport } from '@/lib/egoOkScoring';
import { useMemo } from 'react';

function reportVisualKey(report: EgoOkReport): string {
  return [
    report.patternCode,
    ...report.egogram.map((s) => `${s.id}:${s.raw}:${s.positiveRaw}:${s.negativeRaw}`),
    ...report.okgram.map((s) => `${s.id}:${s.raw}`),
  ].join('|');
}

function HiddenTraitBadgeInline({ card }: { card: FourMoodCard }) {
  if (!card.hiddenTraitTag) return null;
  const meta = HIDDEN_TRAIT_OVERLAY[card.hiddenTraitTag];
  return (
    <span
      className="ml-1 inline rounded border border-violet-400/30 bg-indigo-950/60 px-1 py-px text-[8px] font-medium text-violet-100"
      title={meta.title}
    >
      {meta.label}
    </span>
  );
}

function MoodCaption({ card }: { card: FourMoodCard }) {
  return (
    <article
      className="min-w-0 flex-1"
      data-scene-key={card.sceneKey}
      title={`[${card.sceneKey}] ${card.subtitle} — ${card.caption} ${card.detail}`}
      aria-label={`${card.title}, ${card.subtitle}, ${card.caption}`}
    >
      <p className="mb-0.5 text-center text-[10px] font-bold tracking-wide text-slate-200">
        {card.hanja} {card.title}
        <HiddenTraitBadgeInline card={card} />
      </p>
      <p className="line-clamp-3 text-center text-[9px] leading-snug text-slate-300 sm:text-[10px]">
        {card.caption}
      </p>
    </article>
  );
}

export default function EgoOkTraitFourMoodsPanel({ report }: { report: EgoOkReport }) {
  const visualKey = reportVisualKey(report);
  const cards = useMemo(() => buildFourMoodCards(report), [report, visualKey]);

  return (
    <section className="w-full border-t border-white/10 pt-3" aria-labelledby="trait-four-moods-heading">
      <header className="mb-2 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
        <h3
          id="trait-four-moods-heading"
          className="text-[11px] font-semibold tracking-wide text-sky-200/95 sm:text-xs"
        >
          {FOUR_MOODS_SECTION_TITLE}
        </h3>
        <p className="text-[10px] text-slate-400">{FOUR_MOODS_SECTION_SUBTITLE}</p>
      </header>

      <EgoOkMindCrewStage report={report} />

      <div className="flex w-full flex-row items-start gap-1.5 sm:gap-2">
        {cards.map((card) => (
          <MoodCaption key={`${card.id}-${card.sceneKey}`} card={card} />
        ))}
      </div>

      <p className="mt-2 text-center text-[9px] leading-snug text-slate-500 sm:text-left">
        {FOUR_MOODS_DISCLAIMER}
      </p>
    </section>
  );
}
