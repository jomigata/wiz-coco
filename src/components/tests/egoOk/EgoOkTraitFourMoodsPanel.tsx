'use client';

import { HIDDEN_TRAIT_OVERLAY } from '@/lib/egoOkFourMoodVisualTags';
import {
  buildFourMoodCards,
  FOUR_MOODS_DISCLAIMER,
  FOUR_MOODS_SECTION_SUBTITLE,
  FOUR_MOODS_SECTION_TITLE,
  type FourMoodCard,
} from '@/lib/egoOkFourMoodScenes';
import type { EgoOkReport } from '@/lib/egoOkScoring';
import Image from 'next/image';
import { useState } from 'react';

function HiddenTraitBadge({ card }: { card: FourMoodCard }) {
  if (!card.hiddenTraitTag) return null;
  const meta = HIDDEN_TRAIT_OVERLAY[card.hiddenTraitTag];
  const corner =
    meta.corner === 'top-right'
      ? 'right-1 top-1'
      : meta.corner === 'top-left'
        ? 'left-1 top-1'
        : 'right-1 bottom-8';
  return (
    <span
      className={`absolute ${corner} z-10 max-w-[4.5rem] rounded-md border border-white/20 bg-indigo-950/70 px-1 py-0.5 text-center text-[8px] font-medium leading-tight text-violet-100 backdrop-blur-sm sm:text-[9px]`}
      title={meta.title}
    >
      {meta.label}
    </span>
  );
}

function MoodTile({ card }: { card: FourMoodCard }) {
  const [src, setSrc] = useState(card.illustrationSrc);
  return (
    <article
      className="flex min-w-0 flex-1 flex-col gap-1"
      title={`${card.subtitle} — ${card.caption} ${card.detail}`}
      aria-label={`${card.title}, ${card.subtitle}, ${card.caption}`}
    >
      <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-slate-900/80 ring-1 ring-white/15">
        <Image
          src={src}
          alt={`${card.title}(${card.hanja}) — ${card.subtitle}`}
          fill
          sizes="(max-width: 640px) 22vw, 160px"
          className="object-cover"
          onError={() => {
            if (src !== card.illustrationFallbackSrc) setSrc(card.illustrationFallbackSrc);
          }}
        />
        <HiddenTraitBadge card={card} />
        <span
          className="absolute bottom-1 left-1/2 z-10 -translate-x-1/2 rounded-md bg-black/55 px-2 py-0.5 text-[10px] font-bold tracking-wide text-white backdrop-blur-sm"
          aria-hidden
        >
          {card.hanja} {card.title}
        </span>
      </div>
      <p className="line-clamp-2 text-center text-[9px] leading-snug text-slate-300 sm:text-[10px]">
        {card.caption}
      </p>
    </article>
  );
}

export default function EgoOkTraitFourMoodsPanel({ report }: { report: EgoOkReport }) {
  const cards = buildFourMoodCards(report);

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
      <div className="flex w-full flex-row items-start gap-1.5 sm:gap-2">
        {cards.map((card) => (
          <MoodTile key={card.id} card={card} />
        ))}
      </div>
      <p className="mt-2 text-center text-[9px] leading-snug text-slate-500 sm:text-left">
        {FOUR_MOODS_DISCLAIMER}
      </p>
    </section>
  );
}