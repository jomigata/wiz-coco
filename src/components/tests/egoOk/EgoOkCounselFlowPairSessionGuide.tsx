'use client';

/** 상담 순서 8번 — 쌍 조율 상세(면담 예시·과제) */
export function EgoOkCounselFlowPairSessionGuide({
  sessionIntro,
  sections,
  closing,
}: {
  topic?: string;
  sessionIntro: string;
  sections: { title: string; lines: string[] }[];
  closing: string;
}) {
  return (
    <section className="mx-auto max-w-3xl space-y-4">
      <p className="rounded-lg border border-white/10 bg-white/[0.03] px-4 py-3 text-sm leading-relaxed text-slate-200">
        {sessionIntro}
      </p>

      <div className="space-y-3">
        {sections.map((sec) => (
          <div
            key={sec.title}
            className="overflow-hidden rounded-xl border border-indigo-500/25 bg-indigo-950/20 ring-1 ring-white/5"
          >
            <h5 className="border-b border-indigo-500/30 bg-indigo-600/25 px-4 py-2.5 text-sm font-bold tracking-tight text-indigo-50">
              {sec.title}
            </h5>
            <ul className="m-0 list-none space-y-0 divide-y divide-white/10 px-4 py-1">
              {sec.lines.map((line) => (
                <li key={line.slice(0, 56)} className="py-2.5 text-sm leading-relaxed text-slate-300">
                  {line}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <p className="border-t border-white/10 pt-3 text-sm font-medium leading-relaxed text-violet-100/90">
        {closing}
      </p>
    </section>
  );
}