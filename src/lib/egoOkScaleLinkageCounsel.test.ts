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

  it('merges dual excess impact without repeated energy clauses', () => {
    const peers: EgoScalePeerStage[] = [{ id: 'A', stage: 7 }];
    const items = buildEgogramLinkageCounselItems('CP', 7, peers);
    const cpA = items.find((i) => i.peerId === 'A');
    expect(cpA?.impact).toContain('에너지가 높아 CP는');
    expect(cpA?.impact).toContain('A는');
    expect(cpA?.impact).not.toMatch(/에너지가 높아[\s\S]*에너지가 높아/);
    expect(cpA?.impact).not.toContain('상대에게 계속 영향을 주려고 합니다');
    expect(cpA?.counsel).toContain('A의 말을 끝까지 듣고');
    expect(cpA?.counsel).not.toMatch(/A는 말을 끝까지 듣고/);
    expect(cpA?.counsel).not.toContain('하십시오');
  });
});