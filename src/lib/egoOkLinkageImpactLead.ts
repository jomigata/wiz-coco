import type { EgoScaleId } from '@/lib/egoOkScoring';

export type LinkageImpactStagePair = {
  left: { id: EgoScaleId; stage: number };
  right: { id: EgoScaleId; stage: number };
  body: string;
};

const LINKAGE_IMPACT_LEAD_RE =
  /^(CP|NP|FC|AC|A) ([1-9])단계 · (CP|NP|FC|AC|A) ([1-9])단계 — ([\s\S]*)$/;

/** 연계 주의 impact 선두 `○ N단계 · ○ N단계 —` 파싱 */
export function splitLinkageImpactLead(text: string): LinkageImpactStagePair | null {
  const m = text.match(LINKAGE_IMPACT_LEAD_RE);
  if (!m) return null;
  return {
    left: { id: m[1] as EgoScaleId, stage: Number(m[2]) },
    right: { id: m[3] as EgoScaleId, stage: Number(m[4]) },
    body: m[5] ?? '',
  };
}