'use client';

import {
  buildFourMoodCards,
  FOUR_MOODS_DISCLAIMER,
  FOUR_MOODS_SECTION_SUBTITLE,
  FOUR_MOODS_SECTION_TITLE,
  type FourMoodCard,
  type FourMoodId,
} from '@/lib/egoOkFourMoodScenes';
import type { EgoOkReport } from '@/lib/egoOkScoring';

const MOOD_SURFACE: Record<
  FourMoodId,
  { gradient: string; ring: string; badge: string }
> = {
  hui: {
    gradient: 'from-amber-500/35 via-orange-400/20 to-sky-900/40',
    ring: 'ring-amber-300/25',
    badge: 'bg-amber-500/90 text-amber-950',
  },
  nu: {
    gradient: 'from-rose-500/30 via-red-400/15 to-slate-900/50',
    ring: 'ring-rose-300/20',
    badge: 'bg-rose-500/85 text-rose-950',
  },
  ai: {
    gradient: 'from-violet-500/30 via-indigo-400/15 to-slate-900/50',
    ring: 'ring-violet-300/20',
    badge: 'bg-violet-500/85 text-violet-950',
  },
  le: {
    gradient: 'from-emerald-500/30 via-teal-400/15 to-sky-900/40',
    ring: 'ring-emerald-300/25',
    badge: 'bg-emerald-500/85 text-emerald-950',
  },
};

function MoodCard({ card }: { card: FourMoodCard }) {
  const surface = MOOD_SURFACE[card.id];
  return (
    <article
      className="flex min-w-0 flex-col gap-1"
      title={card.detail}
      aria-label={`${card.title}, ${card.subtitle}, ${card.caption}`}
    >
      <div
        className={`relative aspect-square w-full overflow-hidden rounded-lg bg-gradient-to-br ${surface.gradient} ring-1 ${surface.ring}`}
      >
        <span
          className={`absolute left-1.5 top-1.5 inline-flex h-6 min-w-6 items-center justify-center rounded-md px-1 text-[11px] font-bold shadow-sm ${surface.badge}`}
          aria-hidden
        >
          {card.hanja}
        </span>
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-0.5 px-2 text-center">
          <span className="text-lg font-bold tracking-tight text-white/90 drop-shadow-sm">
            {card.title}
          </span>
          <span className="text-[9px] font-medium leading-tight text-white/55">일러스트 예정</span>
        </div>
      </div>
      <p className="text-[9px] font-semibold leading-tight text-sky-200/80">{card.subtitle}</p>
      <p className="text-[10px] leading-snug text-slate-200">{card.caption}</p>
    </article>
  );
}

export default function EgoOkTraitFourMoodsPanel({ report }: { report: EgoOkReport }) {
  const cards = buildFourMoodCards(report);

  return (
    <section
      className="mt-2 w-[16.75rem] max-w-full"
      aria-labelledby="trait-four-moods-heading"
    >
      <header className="mb-1.5 space-y-0.5">
        <h3
          id="trait-four-moods-heading"
          className="text-[11px] font-semibold tracking-wide text-sky-200/95"
        >
          {FOUR_MOODS_SECTION_TITLE}
        </h3>
        <p className="text-[10px] leading-snug text-slate-400">{FOUR_MOODS_SECTION_SUBTITLE}</p>
      </header>
      <div className="grid grid-cols-2 gap-2">
        {cards.map((card) => (
          <MoodCard key={card.id} card={card} />
        ))}
      </div>
      <p className="mt-2 text-[9px] leading-snug text-slate-500">{FOUR_MOODS_DISCLAIMER}</p>
    </section>
  );
}