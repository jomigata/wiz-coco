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

describe('buildValidityScaleDisplayRows supplementary blurbs', () => {
  const allNormal = computeEgoOkValidityProfile(answersForNos([]));

  it('includes distinct supplementary blurbs per scale', () => {
    const rows = buildValidityScaleDisplayRows(allNormal);
    const blurbs = rows.map((r) => r.supplementaryBlurb);
    expect(blurbs.every((b) => b.length > 8)).toBe(true);
    expect(new Set(blurbs).size).toBe(4);
  });

  it('keeps supplementary blurbs stable for the same exam', () => {
    const a = buildValidityScaleDisplayRows(allNormal).map((r) => r.supplementaryBlurb);
    const b = buildValidityScaleDisplayRows(allNormal).map((r) => r.supplementaryBlurb);
    expect(a).toEqual(b);
  });
});