import type { EgoOkAnalysisDetailTab } from '@/components/tests/egoOk/egoOkReportTabNav';
import type { EgoScaleId } from '@/lib/egoOkScoring';

const HASH_PREFIX = 'ego-ok-analysis=';
const EGO_IDS = new Set<EgoScaleId>(['CP', 'NP', 'A', 'FC', 'AC']);

export type EgoOkAnalysisDeeplink = {
  tab: EgoOkAnalysisDetailTab;
  egoId: EgoScaleId;
};

export function parseEgoOkAnalysisDeeplink(hash: string): EgoOkAnalysisDeeplink | null {
  const raw = hash.startsWith('#') ? hash.slice(1) : hash;
  if (!raw.startsWith(HASH_PREFIX)) return null;
  const payload = raw.slice(HASH_PREFIX.length);
  const colon = payload.indexOf(':');
  if (colon < 0) return null;
  const tab = payload.slice(0, colon);
  const egoId = payload.slice(colon + 1);
  if (tab !== 'polarity' && tab !== 'inner') return null;
  if (!EGO_IDS.has(egoId as EgoScaleId)) return null;
  return { tab, egoId: egoId as EgoScaleId };
}

export function syncEgoOkAnalysisDeeplink(view: EgoOkAnalysisDeeplink | null): void {
  if (typeof window === 'undefined') return;
  const base = `${window.location.pathname}${window.location.search}`;
  if (!view) {
    if (window.location.hash.includes(HASH_PREFIX)) {
      window.history.replaceState(null, '', base);
    }
    return;
  }
  const nextHash = `#${HASH_PREFIX}${view.tab}:${view.egoId}`;
  if (window.location.hash !== nextHash) {
    window.history.replaceState(null, '', `${base}${nextHash}`);
  }
}