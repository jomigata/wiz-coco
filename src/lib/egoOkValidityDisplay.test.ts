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

  it('includes item and criteria evidence for detail expand', () => {
    const rows = buildValidityScaleDisplayRows(allNormal);
    const vrin = rows.find((row) => row.id === 'vrin');
    expect(vrin?.evidence.some((line) => line.label === '채점 기준')).toBe(true);
    expect(vrin?.evidence.some((line) => line.label.includes('번 ↔'))).toBe(true);
    const lie = rows.find((row) => row.id === 'lie');
    expect(lie?.evidence.some((line) => line.label === '바람직성(L) 문항')).toBe(true);
    expect(JSON.stringify(rows)).not.toContain('참고 신뢰도');
  });
});