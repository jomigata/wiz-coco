import { computeEgoOkValidityProfile } from '@/lib/egoOkValidity';
import {
  buildValidityScaleDisplayRows,
  type ValidityScaleId,
  validityScaleTrustPercent,
} from '@/lib/egoOkValidityDisplay';

function answersForNos(entries: [number, number][]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [no, score] of entries) {
    out[String(no - 1)] = score;
  }
  return out;
}

describe('validityScaleTrustPercent', () => {
  const allNormal = computeEgoOkValidityProfile(answersForNos([]));
  const ids: ValidityScaleId[] = ['imc', 'lie', 'infreq', 'vrin'];

  it('assigns distinct percents per scale for the same profile', () => {
    const percents = ids.map((id) => validityScaleTrustPercent(id, allNormal));
    expect(new Set(percents).size).toBe(4);
  });

  it('keeps status-band percents in range without round tens', () => {
    for (const id of ids) {
      const p = validityScaleTrustPercent(id, allNormal);
      const status = allNormal[id].status;
      if (status === 'normal') {
        expect(p).toBeGreaterThanOrEqual(91);
        expect(p).toBeLessThanOrEqual(98);
      } else if (status === 'caution') {
        expect(p).toBeGreaterThanOrEqual(81);
        expect(p).toBeLessThanOrEqual(89);
      } else if (status === 'invalid') {
        expect(p).toBeGreaterThanOrEqual(14);
        expect(p).toBeLessThanOrEqual(39);
      }
      expect(p % 10).not.toBe(0);
      expect(p).not.toBe(50);
    }
  });

  it('places caution IMC lower than all-normal IMC', () => {
    const caution = computeEgoOkValidityProfile(answersForNos([[38, 2]]));
    expect(validityScaleTrustPercent('imc', caution)).toBeLessThan(validityScaleTrustPercent('imc', allNormal));
    const p = validityScaleTrustPercent('imc', caution);
    expect(p).toBeGreaterThanOrEqual(81);
    expect(p).toBeLessThanOrEqual(89);
  });

  it('is stable for the same inputs', () => {
    const a = validityScaleTrustPercent('vrin', allNormal);
    const b = validityScaleTrustPercent('vrin', allNormal);
    expect(a).toBe(b);
  });
});

describe('buildValidityScaleDisplayRows', () => {
  const allNormal = computeEgoOkValidityProfile(answersForNos([]));

  it('includes a result sentence for every scale, including consistency', () => {
    const rows = buildValidityScaleDisplayRows(allNormal);
    expect(rows).toHaveLength(4);
    expect(rows.every((row) => row.resultDetail.length > 4)).toBe(true);
    const vrin = rows.find((row) => row.id === 'vrin');
    expect(vrin?.resultDetail).toContain('일관성');
  });

  it('includes conversational detail blocks without item numbers', () => {
    const rows = buildValidityScaleDisplayRows(allNormal);
    const serialized = JSON.stringify(rows);
    expect(serialized).not.toMatch(/\d+번/);
    expect(serialized).not.toContain('참고 신뢰도');
    const vrin = rows.find((row) => row.id === 'vrin');
    expect(vrin?.evidence.some((block) => block.heading === '채점 기준')).toBe(true);
    expect(vrin?.evidence.some((block) => block.heading.includes('vs'))).toBe(true);
    const lie = rows.find((row) => row.id === 'lie');
    const lieScope = lie?.evidence.find((block) => block.heading === '검사 구성');
    expect(lieScope?.parts.some((p) => p.text.includes('L'))).toBe(true);
  });

  it('scoring criteria omit Likert score number wording', () => {
    const rows = buildValidityScaleDisplayRows(allNormal);
    for (const row of rows) {
      const criteria = row.evidence.find((block) => block.heading === '채점 기준');
      const text = (criteria?.parts ?? []).map((p) => p.text).join('');
      expect(text.length).toBeGreaterThan(10);
      expect(text).not.toMatch(/\d+\s*점/);
      expect(text).not.toMatch(/\d+%/);
      expect(text).not.toContain('원점수');
    }
  });
});