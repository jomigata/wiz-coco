'use client';

import {
  TRAIT_OVERVIEW_PLAIN_ACCENT_TOKEN,
  traitOverviewPlainAccentTone,
} from '@/components/tests/egoOk/egoOkTraitOverviewPlainAccent';
import { renderReportTextWithPlainAccent } from '@/components/tests/egoOk/egoOkReportAccentRender';
import { normalizeReportProse } from '@/lib/egoOkReportProseFormat';

/** 전체적인 성격특성 — 장점·단점 본문 (plainBlend 쉬운 말 강조) */
export function TraitOverviewPlainAccentBody({ text }: { text: string }) {
  const prose = normalizeReportProse(text).replace(/\n+/g, ' ');
  return (
    <>
      {renderReportTextWithPlainAccent(prose, TRAIT_OVERVIEW_PLAIN_ACCENT_TOKEN, traitOverviewPlainAccentTone, {
        keyPrefix: 'tpl',
      })}
    </>
  );
}