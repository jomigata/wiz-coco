import { EGO_OK_ITEM_BANK_ID } from '@/data/egoOkQuestions';
import { computeEgoOkValidityProfile } from '@/lib/egoOkValidity';

const is99 = EGO_OK_ITEM_BANK_ID === 'ego-ok-99';

function answersForNos(entries: [number, number][]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [no, score] of entries) {
    out[String(no - 1)] = score;
  }
  return out;
}

describe('computeEgoOkValidityProfile (99-item bank)', () => {
  beforeAll(() => {
    if (!is99) {
      console.warn('Skipping 99-bank tests: current bank is', EGO_OK_ITEM_BANK_ID);
    }
  });

  it('IMC: two items at 3 or below → invalid', () => {
    if (!is99) return;
    const v = computeEgoOkValidityProfile(
      answersForNos([
        [38, 3],
        [68, 2],
      ]),
    );
    expect(v.imc.failCount).toBe(2);
    expect(v.imc.status).toBe('invalid');
    expect(v.overall).toBe('invalid');
  });

  it('Infreq: two items at 3 or above → invalid', () => {
    if (!is99) return;
    const v = computeEgoOkValidityProfile(
      answersForNos([
        [26, 4],
        [58, 3],
        [78, 1],
      ]),
    );
    expect(v.infreq.raw).toBe(2);
    expect(v.infreq.status).toBe('invalid');
  });

  it('includes count-only issueBrief when IMC fails', () => {
    if (!is99) return;
    const v = computeEgoOkValidityProfile(answersForNos([[38, 2]]));
    expect(v.imc.issueBrief).toMatch(/현실·주의 반응 이상/);
    expect(v.imc.issueBrief).toMatch(/1곳/);
    expect(v.imc.issueBrief).not.toMatch(/38번/);
  });

  it('VRIN: both ends 4+ on pair 3-49 → mismatch', () => {
    if (!is99) return;
    const v = computeEgoOkValidityProfile(
      answersForNos([
        [3, 5],
        [49, 5],
      ]),
    );
    expect(v.vrin.mismatchPairs).toBeGreaterThanOrEqual(1);
    expect(v.vrin.issueBrief).toMatch(/1쌍/);
    expect(v.vrin.mismatchThemes?.length).toBeGreaterThanOrEqual(1);
  });

  it('VRIN: pair 4-81 (CP− vs AC+) both 4+ → mismatch', () => {
    if (!is99) return;
    const v = computeEgoOkValidityProfile(
      answersForNos([
        [4, 5],
        [81, 5],
      ]),
    );
    expect(v.vrin.mismatchPairs).toBeGreaterThanOrEqual(1);
    expect(v.vrin.issueBrief).toMatch(/불일치/);
  });

  it('VRIN: pair 7-26 (FC+ vs F) both 4+ → mismatch', () => {
    if (!is99) return;
    const v = computeEgoOkValidityProfile(
      answersForNos([
        [7, 5],
        [26, 5],
      ]),
    );
    expect(v.vrin.mismatchPairs).toBeGreaterThanOrEqual(1);
    expect(v.vrin.issueBrief).not.toMatch(/7번/);
  });

  it('Lie: two items at 2 or below → caution only (not invalid)', () => {
    if (!is99) return;
    const v = computeEgoOkValidityProfile(
      answersForNos([
        [15, 1],
        [48, 2],
        [88, 5],
      ]),
    );
    expect(v.lie.raw).toBe(2);
    expect(v.lie.status).toBe('caution');
    expect(v.overall).not.toBe('invalid');
  });
});
