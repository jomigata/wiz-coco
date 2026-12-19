import { buildHeartCrewScene, HEART_CREW_SECTION_TITLE } from '@/lib/egoOkHeartCrewScene';
import { rawScoreToPlus243Tier } from '@/lib/egogram243Plus';
import type { EgoOkReport, EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';

function mockScale(id: EgoScaleId, raw: number, pos: number, neg: number): EgoOkScaleScore {
  return {
    id,
    label: id,
    raw,
    max: 50,
    min: 10,
    threeLevel: 'B',
    fiveLevel: 'C',
    positiveRaw: pos,
    negativeRaw: neg,
    negativePercent: Math.round((neg / (pos + neg)) * 100),
  };
}

function mockReport(egogram: EgoOkScaleScore[], patternCode = 'N'): EgoOkReport {
  const byScale = Object.fromEntries(
    egogram.map((s) => [s.id, { tier: rawScoreToPlus243Tier(s.raw), pattern243Letter: 'B' as const }]),
  ) as EgoOkReport['pattern243Plus']['byScale'];
  return {
    itemBankId: 'test',
    patternCode,
    pattern243Plus: {
      codeAscii: 'B−B+B+C+B',
      codeLabel: 'B−B+B+C+B',
      byScale,
      groups: {} as EgoOkReport['pattern243Plus']['groups'],
    },
    pattern243: {
      basicPattern: '',
      sections: {},
      sectionLabels: {},
      missing: true,
      reportNo: null,
    },
    egogram,
    okgram: [
      { id: 'U+', raw: 22, max: 50, min: 10 },
      { id: 'U-', raw: 18, max: 50, min: 10 },
      { id: 'I+', raw: 24, max: 50, min: 10 },
      { id: 'I-', raw: 16, max: 50, min: 10 },
    ],
    okDifference: { uDiff: 4, iDiff: 8, uGrade: 'C', iGrade: 'B' },
    lifePosition: { uAxis: 4, iAxis: 8, kind: '자타긍정', summary: '' },
    nonContinuityPercent: 0,
    nonContinuityPenalty: 0,
    plus243: { cpNpSum: 0, cpNpLevel: 'B', aSum: 0, aLevel: 'B', fcAcSum: 0, fcAcLevel: 'B' },
    answeredCount: 90,
    compositeChart: [],
  };
}

describe('buildHeartCrewScene', () => {
  it('maps N-type sample: NP lead, FC soft edge', () => {
    const egogram = [
      mockScale('CP', 31, 18, 14),
      mockScale('NP', 34, 20, 12),
      mockScale('A', 29, 19, 14),
      mockScale('FC', 23, 15, 12),
      mockScale('AC', 29, 16, 15),
    ];
    const scene = buildHeartCrewScene(mockReport(egogram, 'N'));
    expect(HEART_CREW_SECTION_TITLE).toBe('나 안의 다섯 크루');
    expect(scene.leadIds).toEqual(['NP']);
    expect(scene.softEdgeIds).toEqual(['FC']);
    const np = scene.members.find((m) => m.id === 'NP')!;
    const fc = scene.members.find((m) => m.id === 'FC')!;
    expect(np.role).toBe('lead');
    expect(fc.role).toBe('soft-edge');
    expect(np.props).toContain('thermos');
    expect(fc.props).toContain('lantern');
    expect(np.figureScale).toBeGreaterThan(fc.figureScale);
    expect(scene.narrative).toContain('NP');
    expect(scene.narrative).toContain('FC');
    expect(scene.counselBridge).toMatch(/FC|한 단계/);
    expect(scene.members).toHaveLength(5);
  });

  it('changes sceneKey when scores change', () => {
    const base = [
      mockScale('CP', 31, 18, 14),
      mockScale('NP', 34, 20, 12),
      mockScale('A', 29, 19, 14),
      mockScale('FC', 23, 15, 12),
      mockScale('AC', 29, 16, 15),
    ];
    const alt = [...base];
    alt[3] = mockScale('FC', 33, 15, 12);
    const a = buildHeartCrewScene(mockReport(base)).sceneKey;
    const b = buildHeartCrewScene(mockReport(alt)).sceneKey;
    expect(a).not.toBe(b);
  });
});