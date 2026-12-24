import { computeEgoOkValidityProfile } from '@/lib/egoOkValidity';
import {
  buildValidityCounselorScaleDetails,
  formatValidityScaleCriteriaHeader,
} from '@/lib/egoOkValidityCounselorDetail';

function answersForNos(entries: [number, number][]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [no, score] of entries) {
    out[String(no - 1)] = score;
  }
  return out;
}

describe('egoOkValidityCounselorDetail', () => {
  it('formats scale top line with 기준 label', () => {
    expect(
      formatValidityScaleCriteriaHeader('4. 일관성 (VRIN)', '불일치 쌍 2개 이상 무효 · 1개 주의'),
    ).toBe('4. 일관성 (VRIN) - 기준 : 불일치 쌍 2개 이상 무효 · 1개 주의');
  });

  it('builds four scale details with item lists and VRIN pair texts', () => {
    const answers = answersForNos([[38, 2]]);
    const validity = computeEgoOkValidityProfile(answers);
    const details = buildValidityCounselorScaleDetails(validity, answers);
    expect(details).toHaveLength(4);
    const imc = details.find((d) => d.row.id === 'imc');
    expect(imc?.itemRows).toHaveLength(2);
    expect(imc?.itemRows[0]?.text.length).toBeGreaterThan(4);
    const imcHit = imc?.itemRows.find((r) => r.no === 38);
    expect(imcHit?.answerChoiceLabel).toMatch(/2점/);
    expect(imcHit?.withinCriterion).toBe(false);
    expect(imcHit?.criterionRule).toContain('3점 이하');
    const vrin = details.find((d) => d.row.id === 'vrin');
    expect(vrin?.vrinPairs).toHaveLength(5);
    expect(vrin?.vrinPairs[0]?.aText).toMatch(/\S/);
    expect(vrin?.counselorNote.length).toBeGreaterThan(5);
  });
});