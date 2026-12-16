import {
  buildEgogramLinkageCounselItems,
  buildEgogramLinkageCounselRecommendedOrder,
  type EgoScalePeerStage,
} from '@/lib/egoOkScaleTraitNarrative';

describe('egogram linkage counsel order', () => {
  it('prioritizes dual excess pairs before balanced recommended links', () => {
    const peers: EgoScalePeerStage[] = [
      { id: 'NP', stage: 5 },
      { id: 'A', stage: 8 },
      { id: 'FC', stage: 5 },
      { id: 'AC', stage: 5 },
    ];
    const items = buildEgogramLinkageCounselItems('CP', 8, peers);
    const order = buildEgogramLinkageCounselRecommendedOrder(items);
    expect(order[0]?.peerId).toBe('A');
    expect(order[0]?.shortTitle).toContain('과잉');
    expect(order).toHaveLength(4);
  });
});