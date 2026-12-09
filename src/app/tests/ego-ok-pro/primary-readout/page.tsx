'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import EgoOkPrimaryReadout from '@/components/tests/egoOk/primaryReadout/EgoOkPrimaryReadout';
import { LoadingMessage } from '@/components/ui/LoadingMessage';
import { profileFromEgoOkReport } from '@/lib/egoOkClientBooklet/fromReport';
import { GUARDED_CLIENT_PROFILE, STEADY_CLIENT_PROFILE } from '@/lib/egoOkClientBooklet/samples';
import type { ClientBookletProfile } from '@/lib/egoOkClientBooklet/types';
import { loadEgoOkReportDraft, saveEgoOkReportDraft } from '@/lib/egoOkReportSession';
import { computeEgoOkReport } from '@/lib/egoOkScoring';
import { getLocalPsychTestArchiveEntry, LOCAL_ARCHIVE_QUERY_KEY } from '@/lib/localPsychTestArchive';
import { isLocalPsychTestDirectActive } from '@/lib/localPsychTestDirectStart';
import { buildPrimaryReadout } from '@/lib/egoOkPrimaryReadout/build';

function formatToday(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

function PrimaryReadoutContent() {
  const searchParams = useSearchParams();
  const sampleQuery = searchParams.get('sample');
  const [ready, setReady] = useState(false);
  const [useSample, setUseSample] = useState(sampleQuery === 'steady' || sampleQuery === 'guarded');
  const [sampleId, setSampleId] = useState<'steady' | 'guarded'>(sampleQuery === 'guarded' ? 'guarded' : 'steady');
  const [sessionProfile, setSessionProfile] = useState<ClientBookletProfile | null>(null);

  useEffect(() => {
    const localDirect = isLocalPsychTestDirectActive(searchParams);
    const archiveId = searchParams.get(LOCAL_ARCHIVE_QUERY_KEY);
    if (localDirect && archiveId) {
      const entry = getLocalPsychTestArchiveEntry(archiveId);
      if (entry?.kind === 'ego-ok-pro') {
        saveEgoOkReportDraft({
          answers: entry.payload.answers,
          clientInfo: entry.payload.clientInfo,
        });
      }
    }
    const draft = loadEgoOkReportDraft();
    if (!draft?.answers) {
      setSessionProfile(null);
      setReady(true);
      return;
    }
    try {
      const report = computeEgoOkReport(draft.answers, draft.clientInfo?.gender);
      setSessionProfile(
        profileFromEgoOkReport(report, draft.clientInfo?.name ?? '', formatToday(), {
          birthYear: draft.clientInfo?.birthYear ?? null,
          gender: draft.clientInfo?.gender ?? '',
        }),
      );
    } catch {
      setSessionProfile(null);
    }
    setReady(true);
  }, [searchParams]);

  const profile =
    !useSample && sessionProfile
      ? sessionProfile
      : sampleId === 'guarded'
        ? GUARDED_CLIENT_PROFILE
        : STEADY_CLIENT_PROFILE;
  const readout = useMemo(() => buildPrimaryReadout(profile), [profile]);
  const query = searchParams.toString();

  if (!ready) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center bg-[#070b14]">
        <LoadingMessage textClassName="text-slate-300" />
      </div>
    );
  }

  return (
    <div className="bg-[#070b14] pb-16 text-slate-100">
      <div className="no-print mx-auto mb-4 flex max-w-[52rem] flex-wrap items-center gap-2">
        <Link href={`/tests/ego-ok-pro/result${query ? `?${query}` : '?localDirect=1'}`} className="text-sm text-sky-300">
          상담 탭
        </Link>
        <Link href={`/tests/ego-ok-pro/client-book${query ? `?${query}` : ''}`} className="text-sm text-pink-200">
          내담자 지도
        </Link>
        <span className="text-sm text-slate-400">{profile.sourceLabel}</span>
        <button type="button" className="rounded-full bg-white/10 px-3 py-1 text-sm ring-1 ring-white/15" onClick={() => { setUseSample(true); setSampleId('steady'); }}>
          정상 샘플
        </button>
        <button type="button" className="rounded-full bg-white/10 px-3 py-1 text-sm ring-1 ring-white/15" onClick={() => { setUseSample(true); setSampleId('guarded'); }}>
          주의 샘플
        </button>
        <button type="button" className="rounded-full bg-white/10 px-3 py-1 text-sm ring-1 ring-white/15" onClick={() => setUseSample(false)}>
          이번 검사
        </button>
        <button type="button" className="ml-auto rounded-full bg-sky-200 px-3 py-1 text-sm font-semibold text-slate-900" onClick={() => window.print()}>
          인쇄 · PDF 저장
        </button>
      </div>
      <EgoOkPrimaryReadout readout={readout} />
    </div>
  );
}

export default function EgoOkPrimaryReadoutPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-[#070b14]"><LoadingMessage textClassName="text-slate-300" /></div>}>
      <PrimaryReadoutContent />
    </Suspense>
  );
}
