import { buildInnerMindAnalysisRows, buildInnerMindPairs, type InnerMindPair } from './egoOkInnerMind';
import { buildInnerMindRowClientTherapyExample } from './egoOkSelfHelpTherapySupplementary';
import type { EgoOkReport } from './egoOkScoring';

function minimalReport(): EgoOkReport {
  const egogram = (['CP', 'NP', 'A', 'FC', 'AC'] as const).map((id) => ({
    id,
    label: id,
    raw: 30,
    max: 50,
    min: 10,
    negativeRaw: 15,
    positiveRaw: 15,
  }));
  const okgram = [
    { id: 'U-' as const, label: 'U−', raw: 28, max: 50, min: 10, negativeRaw: 14, positiveRaw: 14 },
    { id: 'U+' as const, label: 'U+', raw: 32, max: 50, min: 10, negativeRaw: 16, positiveRaw: 16 },
    { id: 'I+' as const, label: 'I+', raw: 26, max: 50, min: 10, negativeRaw: 13, positiveRaw: 13 },
    { id: 'I-' as const, label: 'I−', raw: 34, max: 50, min: 10, negativeRaw: 17, positiveRaw: 17 },
  ];
  return { egogram, okgram } as EgoOkReport;
}

describe('buildInnerMindRowClientTherapyExample', () => {
  it('builds per-ego title and steps tied to counsel point', () => {
    const pairs = buildInnerMindPairs(minimalReport().egogram, minimalReport().okgram);
    const rows = buildInnerMindAnalysisRows(pairs as InnerMindPair[]);
    const cp = rows.find((r) => r.egoId === 'CP')!;
    const example = buildInnerMindRowClientTherapyExample(cp);
    expect(example.title).toContain('CP');
    expect(example.playbook.steps.some((s) => s.includes('CP'))).toBe(true);
    expect(example.playbook.steps.some((s) => s.includes(cp.counselPoints[0]!.slice(0, 8)))).toBe(true);
  });
});