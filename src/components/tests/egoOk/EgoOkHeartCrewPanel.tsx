'use client';

import { HeartCrewSvgStage } from '@/components/tests/egoOk/heartCrew/HeartCrewSvgStage';
import {
  buildHeartCrewScene,
  HEART_CREW_DISCLAIMER,
  type HeartCrewMember,
} from '@/lib/egoOkHeartCrewScene';
import type { EgoOkReport } from '@/lib/egoOkScoring';
import Image from 'next/image';
import { useMemo } from 'react';

function reportCrewKey(report: EgoOkReport): string {
  return report.egogram.map((s) => `${s.id}:${s.raw}`).join('|') + report.patternCode;
}

function MemberLegendRow({ member }: { member: HeartCrewMember }) {
  const roleLabel =
    member.role === 'lead'
      ? '전면·밝은 톤'
      : member.role === 'soft-edge'
        ? '가장자리·작은 불씨'
        : '중간·정돈된 자세';
  return (
    <li className="min-w-0 text-[9px] leading-snug text-slate-300 sm:text-[10px]">
      <span className="font-semibold text-sky-200/95">{member.code}</span>
      <span className="text-slate-500"> · </span>
      <span className="text-slate-400">{roleLabel}</span>
      <span className="text-slate-500"> — </span>
      {member.poseLine}
    </li>
  );
}

export default function EgoOkHeartCrewPanel({ report }: { report: EgoOkReport }) {
  const key = reportCrewKey(report);
  const scene = useMemo(() => buildHeartCrewScene(report), [report, key]);

  return (
    <section
      className="w-full border-t border-white/10 pt-3"
      aria-labelledby="trait-heart-crew-heading"
      data-scene-key={scene.sceneKey}
    >
      <header className="mb-2 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
        <h3
          id="trait-heart-crew-heading"
          className="text-[11px] font-semibold tracking-wide text-sky-200/95 sm:text-xs"
        >
          {scene.title}
        </h3>
        <p className="text-[10px] text-slate-400">{scene.subtitle}</p>
      </header>

      <div className="relative overflow-hidden rounded-xl ring-1 ring-white/15">
        <div className="pointer-events-none absolute inset-0 opacity-[0.22]">
          <Image
            src={scene.posterTextureSrc}
            alt=""
            fill
            unoptimized
            className="object-cover object-center"
            sizes="(max-width: 640px) 100vw, 400px"
          />
        </div>
        <div className="relative bg-slate-950/40 p-2 sm:p-2.5">
          <HeartCrewSvgStage members={scene.members} className="h-auto w-full max-h-[220px]" />
        </div>
      </div>

      <p className="mt-2 text-[10px] leading-relaxed text-slate-300 sm:text-[11px]">{scene.narrative}</p>
      <p className="mt-1.5 rounded-md border border-violet-400/20 bg-violet-950/25 px-2 py-1.5 text-[9px] leading-snug text-violet-100/90 sm:text-[10px]">
        <span className="font-semibold text-violet-200">상담 포인트 — </span>
        {scene.counselBridge}
      </p>

      <ul className="mt-2 grid gap-1 sm:grid-cols-2 sm:gap-x-3">
        {scene.members.map((m) => (
          <MemberLegendRow key={m.id} member={m} />
        ))}
      </ul>

      <p className="mt-2 text-center text-[9px] leading-snug text-slate-500 sm:text-left">
        {HEART_CREW_DISCLAIMER}
      </p>
    </section>
  );
}