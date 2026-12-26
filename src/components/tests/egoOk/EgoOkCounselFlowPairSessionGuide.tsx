'use client';

/** 상담 순서 8번 — 쌍 조율 상세(면담 예시·과제) */
export function EgoOkCounselFlowPairSessionGuide({
  topic,
  prompts,
}: {
  topic: string;
  prompts: string[];
}) {
  return (
    <section className="mx-auto max-w-3xl space-y-4">
      <p className="text-sm font-medium leading-relaxed text-slate-200">{topic}</p>
      <ul className="m-0 list-inside list-disc space-y-3 text-sm leading-relaxed text-slate-300 [word-break:keep-all]">
        {prompts.map((line) => (
          <li key={line.slice(0, 56)}>{line}</li>
        ))}
      </ul>
    </section>
  );
}