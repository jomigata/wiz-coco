'use client';

import { Plus243KeyText } from '@/components/tests/egoOk/Plus243Display';

/** 상담 순서 — 블록 타이틀 바로 아래 결과 한 줄 */
export function CounselFlowStepTopic({ text }: { text: string }) {
  return (
    <p className="mt-1.5 text-sm font-semibold leading-snug text-slate-300 sm:text-[15px]">
      <Plus243KeyText text={text} />
    </p>
  );
}