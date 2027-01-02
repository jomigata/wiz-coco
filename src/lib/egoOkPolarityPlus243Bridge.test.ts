import { buildEgogramPolarityRows } from '@/lib/egoOkEgogramPolarity';
import {
  buildPolarityPlus243RegulationPlan,
  formatPolarityPlus243GlancePriorityChain,
} from '@/lib/egoOkPolarityPlus243Bridge';
import type { EgoOkScaleScore } from '@/lib/egoOkScoring';

function stubScale(id: EgoOkScaleScore['id'], negativeRaw: number, positiveRaw: number): EgoOkScaleScore {
  const raw = negativeRaw + positiveRaw;
  return {
    id,
    label: id,
    raw,
    max: 50,
    min: 10,
    negativeRaw,
    positiveRaw,
  } as EgoOkScaleScore;
}

describe('egoOkPolarityPlus243Bridge', () => {
  it('prioritizes energy first when stage is excess and negativity is high', () => {
    const scale = stubScale('FC', 22, 20);
    const row = buildEgogramPolarityRows([scale])[0]!;
    const plan = buildPolarityPlus243RegulationPlan(scale, row);
    expect(plan.lead).toBe('energy');
    expect(plan.priorityOrderLabel).toContain('9단계');
    expect(plan.priorityOrderLabel).toContain('부정');
  });

  it('builds glance chain with stage and negative percent', () => {
    const egogram = [
      stubScale('CP', 8, 17),
      stubScale('FC', 14, 11),
    ];
    const rows = buildEgogramPolarityRows(egogram);
    const byId = Object.fromEntries(egogram.map((s) => [s.id, s])) as Record<string, EgoOkScaleScore>;
    const chain = formatPolarityPlus243GlancePriorityChain(rows, byId as never);
    expect(chain).toMatch(/FC\(/);
    expect(chain).toMatch(/부정\d+%/);
  });
});