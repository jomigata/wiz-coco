'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import EgoOkClientBooklet from '@/components/tests/egoOk/clientBooklet/EgoOkClientBooklet';
import { LoadingMessage } from '@/components/ui/LoadingMessage';
import { buildClientBooklet } from '@/lib/egoOkClientBooklet/content';
import { profileFromEgoOkReport } from '@/lib/egoOkClientBooklet/fromReport';
import { GUARDED_CLIENT_PROFILE, STEADY_CLIENT_PROFILE } from '@/lib/egoOkClientBooklet/samples';
import { loadEgoOkReportDraft, saveEgoOkReportDraft } from '@/lib/egoOkReportSession';
import { computeEgoOkReport } from '@/lib/egoOkScoring';
import { isLocalPsychTestDirectActive } from '@/lib/localPsychTestDirectStart';
import { getLocalPsychTestArchiveEntry, LOCAL_ARCHIVE_QUERY_KEY } from '@/lib/localPsychTestArchive';
import type { ClientBookletProfile } from '@/lib/egoOkClientBooklet/types';

function formatToday(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

function ClientBookContent() {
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
  const booklet = useMemo(() => buildClientBooklet(profile), [profile]);

  if (!ready) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center bg-[#070b14]">
        <LoadingMessage textClassName="text-slate-300" />
      </div>
    );
  }

  return (
    <div className="bg-[#070b14] pb-16 text-slate-100">
      <div className="no-print mx-auto mb-4 flex max-w-[46rem] flex-wrap items-center gap-2">
        <Link href="/tests/ego-ok-pro/result?localDirect=1" className="text-sm text-sky-300 hover:text-sky-200">
          상담사 리포트
        </Link>
        <Link href="/tests/ego-ok-pro/primary-readout" className="text-sm text-sky-200 hover:text-sky-100">
          1차 판독
        </Link>
        <span className="text-slate-600">·</span>
        <span className="text-sm text-slate-400">{profile.sourceLabel}</span>
        <button
          type="button"
          className="rounded-full bg-white/10 px-3 py-1 text-sm text-slate-100 ring-1 ring-white/15"
          onClick={() => {
            setUseSample(true);
            setSampleId('steady');
          }}
        >
          안정 샘플
        </button>
        <button
          type="button"
          className="rounded-full bg-white/10 px-3 py-1 text-sm text-slate-100 ring-1 ring-white/15"
          onClick={() => {
            setUseSample(true);
            setSampleId('guarded');
          }}
        >
          주의 샘플
        </button>
        <button
          type="button"
          className="rounded-full bg-white/10 px-3 py-1 text-sm text-slate-100 ring-1 ring-white/15"
          onClick={() => setUseSample(false)}
        >
          이번 검사
        </button>
        <button
          type="button"
          className="ml-auto rounded-full bg-pink-200 px-3 py-1 text-sm font-semibold text-slate-900"
          onClick={() => window.print()}
        >
          인쇄 · PDF 저장
        </button>
      </div>
      <EgoOkClientBooklet booklet={booklet} />
    </div>
  );
}

export default function EgoOkClientBookPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#070b14]">
          <LoadingMessage textClassName="text-slate-300" />
        </div>
      }
    >
      <ClientBookContent />
    </Suspense>
  );
}
