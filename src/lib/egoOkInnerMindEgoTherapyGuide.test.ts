import { buildInnerMindAnalysisRows, buildInnerMindPairs, type InnerMindAnalysisRow } from './egoOkInnerMind';
import { buildInnerMindEgoTherapyGuide } from './egoOkInnerMindEgoTherapyGuide';
import type { EgoOkReport } from './egoOkScoring';

function minimalReport(overrides?: Partial<{ cp: number; uMinus: number }>): EgoOkReport {
  const cp = overrides?.cp ?? 28;
  const uMinus = overrides?.uMinus ?? 22;
  return {
    egogram: [
      { id: 'CP', label: 'CP', raw: cp, max: 10, min: 10, negativeRaw: 0, positiveRaw: 0 },
      { id: 'NP', label: 'NP', raw: 25, max: 10, min: 10, negativeRaw: 0, positiveRaw: 0 },
      { id: 'A', label: 'A', raw: 25, max: 10, min: 10, negativeRaw: 0, positiveRaw: 0 },
      { id: 'FC', label: 'FC', raw: 25, max: 10, min: 10, negativeRaw: 0, positiveRaw: 0 },
      { id: 'AC', label: 'AC', raw: 25, max: 10, min: 10, negativeRaw: 0, positiveRaw: 0 },
    ],
    okgram: [
      { id: 'U-', raw: uMinus },
      { id: 'U+', raw: 25 },
      { id: 'I+', raw: 25 },
      { id: 'I-', raw: 25 },
    ],
  } as EgoOkReport;
}

function cpRow(report: EgoOkReport): InnerMindAnalysisRow {
  const rows = buildInnerMindAnalysisRows(buildInnerMindPairs(report.egogram, report.okgram));
  return rows.find((r) => r.egoId === 'CP')!;
}

describe('buildInnerMindEgoTherapyGuide', () => {
  it('returns counselor and client sections for each ego row', () => {
    const rows = buildInnerMindAnalysisRows(
      buildInnerMindPairs(minimalReport().egogram, minimalReport().okgram),
    );
    for (const row of rows) {
      const guide = buildInnerMindEgoTherapyGuide(row);
      expect(guide.counselorTasks.length).toBeGreaterThanOrEqual(3);
      expect(guide.clientSelfHelpSteps.length).toBeGreaterThanOrEqual(3);
      expect(guide.clientSelfHelpLead.length).toBeGreaterThan(10);
    }
  });

  it('mentions 겉·속 for misaligned CP pair', () => {
    const row = cpRow(minimalReport({ cp: 32, uMinus: 18 }));
    expect(row.gapPct).toBeGreaterThanOrEqual(6);
    const guide = buildInnerMindEgoTherapyGuide(row);
    const blob = guide.counselorTasks.join(' ');
    expect(blob).toMatch(/겉\(CP\)|속\(U/);
    expect(guide.clientSelfHelpSteps.some((s) => s.includes('왼쪽'))).toBe(true);
  });

  it('uses maintain copy when band is aligned', () => {
    const row = cpRow(minimalReport({ cp: 25, uMinus: 24 }));
    expect(row.band).toBe('aligned');
    const guide = buildInnerMindEgoTherapyGuide(row);
    expect(guide.clientSelfHelpLead).toContain('맞는 편');
  });
});