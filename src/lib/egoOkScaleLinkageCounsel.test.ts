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
    const order = buildEgogramLinkageCounselRecommendedOrder('CP', 8, peers, items);
    expect(order[0]?.peerId).toBe('A');
    expect(order[0]?.shortTitle).toBe('과잉');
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

  it('uses plain reflect-back wording for one-sided excess counsel', () => {
    const peers: EgoScalePeerStage[] = [{ id: 'NP', stage: 5 }];
    const items = buildEgogramLinkageCounselItems('CP', 8, peers);
    const np = items.find((i) => i.peerId === 'NP');
    expect(np?.counsel).toContain('NP의 기분과 입장을 짧게 되돌려 말해 보세요');
    expect(np?.counsel).not.toContain('되물어');
  });

  it.each([
    ['CP', 8],
    ['NP', 8],
    ['A', 8],
    ['FC', 8],
    ['AC', 8],
  ] as const)('tab ego %s uses peer-only recommended order (no ↔)', (selfId, stage) => {
    const peers: EgoScalePeerStage[] = [
      { id: 'CP', stage: 5 },
      { id: 'NP', stage: 5 },
      { id: 'A', stage: 8 },
      { id: 'FC', stage: 5 },
      { id: 'AC', stage: 5 },
    ].filter((p) => p.id !== selfId);
    const items = buildEgogramLinkageCounselItems(selfId, stage, peers);
    const order = buildEgogramLinkageCounselRecommendedOrder(selfId, stage, peers, items);
    const joined = order.map((s) => `${s.peerId} ${s.shortTitle}`).join(' ');
    expect(joined).not.toContain('↔');
    expect(joined).not.toContain(`${selfId}↔`);
    for (const step of order) {
      expect(step.peerId).not.toBe(selfId);
      expect(step.shortTitle).not.toMatch(/^(CP|NP|A|FC|AC)\s/);
      expect(['과잉', '과잉 영', '과×부', '부족', '권장']).toContain(step.shortTitle);
    }
  });

  it('short titles omit tab ego name when self is the excess side', () => {
    const peers: EgoScalePeerStage[] = [
      { id: 'NP', stage: 5 },
      { id: 'A', stage: 8 },
      { id: 'FC', stage: 5 },
      { id: 'AC', stage: 5 },
    ];
    const items = buildEgogramLinkageCounselItems('CP', 8, peers);
    const npItem = items.find((i) => i.peerId === 'NP');
    expect(npItem?.shortTitle).toBe('과잉 영');
    expect(npItem?.shortTitle).not.toContain('CP');
  });

  it('NP tab order uses compact tags without peer id in label (like CP tab)', () => {
    const peers: EgoScalePeerStage[] = [
      { id: 'CP', stage: 7 },
      { id: 'A', stage: 8 },
      { id: 'FC', stage: 5 },
      { id: 'AC', stage: 5 },
    ];
    const items = buildEgogramLinkageCounselItems('NP', 8, peers);
    const order = buildEgogramLinkageCounselRecommendedOrder('NP', 8, peers, items);
    const aStep = order.find((s) => s.peerId === 'A');
    expect(aStep?.shortTitle).toBe('과잉');
    const cpStep = order.find((s) => s.peerId === 'CP');
    expect(cpStep?.shortTitle).toBe('과잉');
    expect(cpStep?.shortTitle).not.toContain('CP');
  });
});