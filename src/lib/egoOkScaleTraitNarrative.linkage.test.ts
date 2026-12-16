import {
  buildEgogramLinkageCounselItems,
  buildEgogramLinkageCounselPlan,
} from '@/lib/egoOkScaleTraitNarrative';
import type { EgoScaleId } from '@/lib/egoOkScoring';

describe('buildEgogramLinkageCounselPlan', () => {
  const peers = (
    [
      ['NP', 5],
      ['A', 7],
      ['FC', 4],
      ['AC', 3],
    ] as const
  ).map(([id, stage]) => ({ id: id as EgoScaleId, stage: stage as 1 }));

  it('orders higher-risk peer linkages first when self is excess', () => {
    const selfId = 'CP' as const;
    const selfStage = 8 as const;
    const items = buildEgogramLinkageCounselItems(selfId, selfStage, peers);
    const plan = buildEgogramLinkageCounselPlan(selfId, selfStage, peers, items);
    expect(plan.length).toBeGreaterThanOrEqual(2);
    expect(plan[0]!.order).toBe(1);
    expect(['A', 'AC']).toContain(plan[0]!.peerId);
    expect(plan[0]!.action).toMatch(/→/);
  });
});