import { computeEgoOkValidityProfile } from '@/lib/egoOkValidity';
import { buildValidityCounselorScaleDetails } from '@/lib/egoOkValidityCounselorDetail';

function answersForNos(entries: [number, number][]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [no, score] of entries) {
    out[String(no - 1)] = score;
  }
  return out;
}

describe('egoOkValidityCounselorDetail', () => {
  it('builds four scale details with item lists and VRIN pair texts', () => {
    const answers = answersForNos([[38, 2]]);
    const validity = computeEgoOkValidityProfile(answers);
    const details = buildValidityCounselorScaleDetails(validity, answers);
    expect(details).toHaveLength(4);
    const imc = details.find((d) => d.row.id === 'imc');
    expect(imc?.itemRows).toHaveLength(2);
    expect(imc?.itemRows[0]?.text.length).toBeGreaterThan(4);
    expect(imc?.itemRows.some((r) => r.flagged)).toBe(true);
    const vrin = details.find((d) => d.row.id === 'vrin');
    expect(vrin?.vrinPairs).toHaveLength(5);
    expect(vrin?.vrinPairs[0]?.aText).toMatch(/\S/);
    expect(vrin?.counselorNote.length).toBeGreaterThan(5);
  });
});