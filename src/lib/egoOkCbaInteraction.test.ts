import {
  EGO_CBA_INTERACTION_PRINCIPLES_KO,
  buildDirectedCbaInteractionTable,
  buildEgogramPairInfluence,
  cbaBandFromStage,
  describeDirectedCbaInteraction,
  listDirectedEgoScalePairs,
  plus243StagesFromEgogram,
} from '@/lib/egoOkCbaInteraction';

const sampleScale = {
  id: 'A' as const,
  label: 'A',
  raw: 30,
  max: 50,
  min: 10,
  threeLevel: 'B' as const,
  fiveLevel: 'C' as const,
  positiveRaw: 0,
  negativeRaw: 0,
  negativePercent: 0,
};

describe('egoOk C–B–A interaction', () => {
  it('maps 9 stages to C/B/A bands', () => {
    expect(cbaBandFromStage(2)).toBe('C');
    expect(cbaBandFromStage(5)).toBe('B');
    expect(cbaBandFromStage(8)).toBe('A');
  });

  it('lists 20 directed ego pairs', () => {
    expect(listDirectedEgoScalePairs()).toHaveLength(20);
  });

  it('exports counsel principles for rules and docs', () => {
    expect(EGO_CBA_INTERACTION_PRINCIPLES_KO.length).toBeGreaterThanOrEqual(5);
    expect(EGO_CBA_INTERACTION_PRINCIPLES_KO.join(' ')).toMatch(/발현 측이 B/);
    expect(EGO_CBA_INTERACTION_PRINCIPLES_KO.join(' ')).toMatch(/20개 방향성/);
  });

  it('A emitter with B receiver mentions buffering', () => {
    const text = describeDirectedCbaInteraction('CP', 7, 'NP', 6);
    expect(text).toMatch(/완충/);
    expect(text).toMatch(/과한 특성/);
  });

  it('pair influence matches legacy CP high NP ok counsel strings', () => {
    const row = buildEgogramPairInfluence('CP', 7, 'NP', 6);
    expect(row.influence).toMatch(/과한 특성이 먼저 나타나기 쉽습니다/);
    expect(row.counsel).toMatch(/더 올리면 과잉/);
    expect(row.directedInfluence).toMatch(/완충/);
  });

  it('builds directed table from egogram stages', () => {
    const egogram = [
      { ...sampleScale, id: 'CP' as const, raw: 38 },
      { ...sampleScale, id: 'NP' as const, raw: 34 },
      { ...sampleScale, id: 'A' as const, raw: 29 },
      { ...sampleScale, id: 'FC' as const, raw: 23 },
      { ...sampleScale, id: 'AC' as const, raw: 29 },
    ];
    const stages = plus243StagesFromEgogram(egogram);
    const table = buildDirectedCbaInteractionTable(stages);
    expect(table).toHaveLength(20);
    expect(table.find((row) => row.emitter === 'NP' && row.receiver === 'FC')?.text).toBeTruthy();
  });
});