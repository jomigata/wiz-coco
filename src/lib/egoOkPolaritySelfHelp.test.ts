import { buildEgogramPolarityRows } from './egoOkEgogramPolarity';
import { buildPolarityRowClientTherapyExample } from './egoOkSelfHelpTherapySupplementary';
import type { EgoOkScaleScore } from './egoOkScoring';

function stubScale(id: EgoOkScaleScore['id'], negativeRaw: number, positiveRaw: number): EgoOkScaleScore {
  return {
    id,
    label: id,
    raw: 30,
    max: 50,
    min: 10,
    negativeRaw,
    positiveRaw,
  } as EgoOkScaleScore;
}

describe('buildPolarityRowClientTherapyExample', () => {
  it('matches self-help tab copy shape and links counsel lead', () => {
    const egogram = (['CP', 'NP', 'A', 'FC', 'AC'] as const).map((id) =>
      stubScale(id, id === 'FC' ? 14 : 8, id === 'FC' ? 11 : 17),
    );
    const fc = buildEgogramPolarityRows(egogram).find((r) => r.id === 'FC')!;
    const example = buildPolarityRowClientTherapyExample(fc, '상담에서 정한 한 줄 실천.');
    expect(example.title).toMatch(/^FC · 부정 \d+% —/);
    expect(example.title).not.toMatch(/FC\(FC\)/);
    expect(example.playbook.scenarios.length).toBeGreaterThan(0);
    expect(example.playbook.steps.some((s) => s.includes('상담에서 정한'))).toBe(true);
  });
});