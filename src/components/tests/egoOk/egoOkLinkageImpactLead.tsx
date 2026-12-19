import type { ReactNode } from 'react';
import type { EgoScaleId } from '@/lib/egoOkScoring';
import {
  splitLinkageImpactLead,
  type LinkageImpactStagePair,
} from '@/lib/egoOkLinkageImpactLead';

/** 연계 카드·순서와 동일 계열 */
export const LINKAGE_SCALE_CHIP_COLOR: Record<EgoScaleId, string> = {
  CP: '#fb7185',
  NP: '#34d399',
  A: '#7dd3fc',
  FC: '#fbbf24',
  AC: '#c4b5fd',
};

function LinkageStageInline({ id, stage }: { id: EgoScaleId; stage: number }) {
  return (
    <span className="inline-flex shrink-0 items-baseline gap-0.5 leading-tight" aria-label={`${id} ${stage}단계`}>
      <span className="text-[0.95em] font-bold tracking-wide" style={{ color: LINKAGE_SCALE_CHIP_COLOR[id] }}>
        {id}
      </span>
      <span className="tabular-nums text-[1.05em] font-bold text-white">{stage}</span>
      <span className="text-[0.82em] font-medium text-slate-300/95">단계</span>
    </span>
  );
}

export function LinkageImpactStageLead({
  left,
  right,
  className,
}: {
  left: LinkageImpactStagePair['left'];
  right: LinkageImpactStagePair['right'];
  className?: string;
}) {
  return (
    <span
      className={`mr-1 inline-flex max-w-full flex-wrap items-center gap-x-1 gap-y-0.5 align-baseline ${className ?? ''}`}
    >
      <span
        className="inline-flex flex-wrap items-center gap-x-1.5 gap-y-0.5 rounded-md border border-white/15 bg-white/[0.08] px-2 py-0.5 leading-tight"
        aria-label={`${left.id} ${left.stage}단계, ${right.id} ${right.stage}단계`}
      >
        <LinkageStageInline id={left.id} stage={left.stage} />
        <span className="select-none text-slate-500/90" aria-hidden>
          ·
        </span>
        <LinkageStageInline id={right.id} stage={right.stage} />
      </span>
      <span className="select-none text-slate-400/90" aria-hidden>
        —
      </span>
    </span>
  );
}

/** 연계 주의 impact — 선두 「○ N단계 · ○ N단계 —」만 칩으로 강조 (카드 상대 자아를 앞에) */
export function LinkageImpactRichText({
  impact,
  peerId,
  renderBody,
}: {
  impact: string;
  peerId: EgoScaleId;
  renderBody: (body: string) => ReactNode;
}) {
  const parsed = splitLinkageImpactLead(impact);
  if (!parsed) {
    return <>{renderBody(impact)}</>;
  }
  const peerChip = parsed.left.id === peerId ? parsed.left : parsed.right;
  const otherChip = parsed.left.id === peerId ? parsed.right : parsed.left;
  return (
    <>
      <LinkageImpactStageLead left={peerChip} right={otherChip} />
      {renderBody(parsed.body)}
    </>
  );
}