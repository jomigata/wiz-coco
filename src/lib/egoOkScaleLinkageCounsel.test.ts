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

  it('adds CP·AC overlap blow-up caution when both are excess', () => {
    const fromCp = buildEgogramLinkageCounselItems('CP', 7, [{ id: 'AC', stage: 7 }]);
    const cpAc = fromCp.find((i) => i.peerId === 'AC');
    expect(cpAc?.impact).toContain('비판·맞춤이 겹치면');
    expect(cpAc?.impact).toContain('참다가 한때');

    const fromAc = buildEgogramLinkageCounselItems('AC', 8, [{ id: 'CP', stage: 9 }]);
    expect(fromAc.find((i) => i.peerId === 'CP')?.impact).toContain('비판·맞춤이 겹치면');

    const notPair = buildEgogramLinkageCounselItems('CP', 7, [{ id: 'A', stage: 7 }]);
    expect(notPair.find((i) => i.peerId === 'A')?.impact).not.toContain('비판·맞춤이 겹치면');
  });

  it('merges dual excess impact without repeated energy clauses', () => {
    const peers: EgoScalePeerStage[] = [{ id: 'A', stage: 7 }];
    const items = buildEgogramLinkageCounselItems('CP', 7, peers);
    const cpA = items.find((i) => i.peerId === 'A');
    expect(cpA?.impact).toContain('에너지가 높아 CP는');
    expect(cpA?.impact).toContain('A는');
    expect(cpA?.impact).not.toMatch(/에너지가 높아[\s\S]*에너지가 높아/);
    expect(cpA?.impact).not.toContain('상대에게 계속 영향을 주려고 합니다');
    expect(cpA?.counsel).toContain('부드럽게 하고');
    expect(cpA?.counsel).toContain('A의 표현이나 말투를 끝까지 듣고');
    expect(cpA?.counsel).not.toMatch(/A는 말을 끝까지 듣고/);
    expect(cpA?.counsel).not.toContain('하십시오');
  });

  it('uses plain dual-deficit counsel with both scale ids', () => {
    const peers: EgoScalePeerStage[] = [{ id: 'A', stage: 2 }];
    const items = buildEgogramLinkageCounselItems('CP', 1, peers);
    const cpA = items.find((i) => i.peerId === 'A');
    expect(cpA?.shortTitle).toContain('이중 부족');
    expect(cpA?.counsel).toContain('CP와 A 모두');
    expect(cpA?.counsel).toContain('한쪽만 한 단계');
    expect(cpA?.counsel).not.toContain('둘 중 한 자아');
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
    const allPeers: EgoScalePeerStage[] = [
      { id: 'CP', stage: 5 },
      { id: 'NP', stage: 5 },
      { id: 'A', stage: 8 },
      { id: 'FC', stage: 5 },
      { id: 'AC', stage: 5 },
    ];
    const peers = allPeers.filter((p) => p.id !== selfId);
    const items = buildEgogramLinkageCounselItems(selfId, stage, peers);
    const order = buildEgogramLinkageCounselRecommendedOrder(items);
    const joined = order.map((s) => `${s.peerId} ${s.shortTitle}`).join(' ');
    expect(joined).not.toContain('↔');
    expect(joined).not.toContain(`${selfId}↔`);
    for (const step of order) {
      expect(step.peerId).not.toBe(selfId);
      expect(step.shortTitle).not.toMatch(/^(CP|NP|A|FC|AC)\b/);
      expect(step.shortTitle).not.toMatch(/\b(CP|NP|A|FC|AC)\s+과잉/);
    }
  });

  it('uses trait-only shortTitle when peer is excess (NP tab, CP high)', () => {
    const peers: EgoScalePeerStage[] = [
      { id: 'CP', stage: 8 },
      { id: 'A', stage: 5 },
      { id: 'FC', stage: 5 },
      { id: 'AC', stage: 5 },
    ];
    const items = buildEgogramLinkageCounselItems('NP', 5, peers);
    const cp = items.find((i) => i.peerId === 'CP');
    expect(cp?.shortTitle).toBe('과잉');
  });

  it('balanced counsel includes pair-specific situation example in parentheses', () => {
    const peers: EgoScalePeerStage[] = [
      { id: 'CP', stage: 5 },
      { id: 'A', stage: 5 },
      { id: 'FC', stage: 5 },
      { id: 'AC', stage: 5 },
    ];
    const items = buildEgogramLinkageCounselItems('NP', 5, peers);
    const fc = items.find((i) => i.peerId === 'FC');
    expect(fc?.counsel).toContain('NP와 FC가 실제로 맞닿는 상황 하나를 정한 뒤(예:');
    expect(fc?.counsel).toContain('챙기려다 놀이·즉흥이 튀어나올 때');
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
    expect(npItem?.shortTitle).toBe('과잉 영향');
    expect(npItem?.shortTitle).not.toContain('CP');
  });
});