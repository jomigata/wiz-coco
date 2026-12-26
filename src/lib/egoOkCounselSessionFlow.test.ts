import { rawScoreToPlus243Tier } from '@/lib/egogram243Plus';
import { buildEgoOkCounselSessionFlow } from '@/lib/egoOkCounselSessionFlow';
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

function mockReport(egogram: EgoOkScaleScore[]): EgoOkReport {
  const byScale = Object.fromEntries(
    egogram.map((s) => [
      s.id,
      { tier: rawScoreToPlus243Tier(s.raw), pattern243Letter: 'B' as const },
    ]),
  ) as EgoOkReport['pattern243Plus']['byScale'];
  return {
    itemBankId: 'test',
    patternCode: 'test',
    pattern243Plus: { codeAscii: '', codeLabel: '', byScale, groups: {} as EgoOkReport['pattern243Plus']['groups'] },
    pattern243: {
      basicPattern: '',
      sections: {},
      sectionLabels: {},
      missing: true,
      reportNo: null,
    },
    egogram,
    okgram: [
      { id: 'U+', label: 'U+', raw: 22, max: 50, min: 10 },
      { id: 'U-', label: 'U-', raw: 18, max: 50, min: 10 },
      { id: 'I+', label: 'I+', raw: 24, max: 50, min: 10 },
      { id: 'I-', label: 'I-', raw: 16, max: 50, min: 10 },
    ],
    okDifference: { uDiff: 4, iDiff: 8, uGrade: 'C', iGrade: 'B' },
    lifePosition: {
      uAxis: 4,
      iAxis: 8,
      kind: '자타긍정',
      summary: '',
      judgmentCode: '자기긍정·타인긍정',
      judgmentBracket: '「자기긍정·타인긍정」',
    },
    nonContinuityPercent: 0,
    nonContinuityPenalty: 0,
    plus243: { cpNpSum: 0, cpNpLevel: 'B', aSum: 0, aLevel: 'B', fcAcSum: 0, fcAcLevel: 'B' },
    answeredCount: 90,
    compositeChart: [],
  };
}

describe('buildEgoOkCounselSessionFlow', () => {
  it('formats A 자아 like other scales and keeps adult-tail sentence ending', () => {
    const egogram = [
      mockScale('CP', 35, 18, 14),
      mockScale('NP', 34, 20, 12),
      mockScale('A', 16, 10, 8),
      mockScale('FC', 29, 15, 12),
      mockScale('AC', 28, 16, 15),
    ];
    expect(rawScoreToPlus243Tier(16).stage).toBe(2);

    const flow = buildEgoOkCounselSessionFlow(mockReport(egogram));
    const pairStep = flow.steps.find((s) => s.title === 'CP↔NP · FC↔AC 조율');
    const aStep = flow.steps.find((s) => s.title === 'A 자아');
    expect(pairStep).toBeDefined();
    expect(pairStep!.selfHelpOmitAdultPairLine).toBe(true);
    expect(pairStep!.prompts.length).toBeLessThanOrEqual(3);
    expect(pairStep!.pairCoordinationSessionGuide?.sections).toHaveLength(2);
    expect(pairStep!.pairCoordinationSessionGuide?.sessionIntro).toContain('CP↔NP');
    expect(pairStep!.pairCoordinationSessionGuide?.sessionIntro).toContain('FC↔AC');
    expect(pairStep!.pairCoordinationSessionGuide?.sections[0]?.title).toMatch(/^CP↔NP/);
    expect(pairStep!.pairCoordinationSessionGuide?.sections[1]?.title).toMatch(/^FC↔AC/);
    expect(pairStep!.topic).toMatch(/CP \(.*단계\)/);
    expect(aStep).toBeDefined();
    expect(aStep!.order).toBeLessThan(pairStep!.order);
    expect(aStep!.relatedScaleId).toBe('A');
    expect(aStep!.topic).toMatch(/2단계/);
    expect(aStep!.topic).toMatch(/ · A$/);

    const fcStep = flow.steps.find((s) => s.title === 'FC 자아');
    if (fcStep) {
      expect(aStep!.prompts).toHaveLength(fcStep.prompts.length);
      expect(aStep!.prompts.some((p) => p.startsWith('과제:'))).toBe(true);
    }

    const tail = aStep!.prompts[aStep!.prompts.length - 1]!;
    expect(tail).toContain('맞나요?」처럼');
    expect(tail).toMatch(/같이합니다\.?$/);
    expect(tail).not.toMatch(/맞나요\?$/);

    const omittedRecommended = flow.omitted.filter((b) => b.title.endsWith(' 자아 해석'));
    expect(omittedRecommended.length).toBeGreaterThan(0);
    const sample = omittedRecommended[0]!;
    expect(sample.resultLine).toMatch(/합계 \d+점/);
    expect(sample.stateLine.length).toBeGreaterThan(4);
    expect(sample.closingLine).toMatch(/순서/);

    const lifeClose = flow.steps[flow.steps.length - 2]!;
    const practiceClose = flow.steps[flow.steps.length - 1]!;
    expect(lifeClose.title).toBe('마무리 · 인생태도 · 자기·타인 축');
    expect(lifeClose.relatedTabId).toBe('ok-life');
    expect(practiceClose.title).toBe('마무리');
    expect(practiceClose.topic).toMatch(/자율 실천|우선 · 인접/);
    expect(flow.omitted.some((b) => b.title === '인생태도 해석')).toBe(false);
  });

  it('includes every ego scale outside the recommended band in counsel steps', () => {
    const egogram = [
      mockScale('CP', 42, 18, 14),
      mockScale('NP', 16, 20, 12),
      mockScale('A', 16, 10, 8),
      mockScale('FC', 14, 15, 12),
      mockScale('AC', 44, 16, 15),
    ];
    const flow = buildEgoOkCounselSessionFlow(mockReport(egogram));
    const egoTitles = flow.steps.filter((s) => s.title.endsWith(' 자아')).map((s) => s.title);
    const egoSteps = flow.steps.filter((s) => s.title.endsWith(' 자아'));
    expect(egoSteps).toHaveLength(5);
    expect(new Set(egoSteps.map((s) => s.title))).toEqual(
      new Set(['CP 자아', 'NP 자아', 'A 자아', 'FC 자아', 'AC 자아']),
    );
    expect(flow.steps[flow.steps.length - 1]!.title).toMatch(/마무리/);
    const npIdx = egoSteps.findIndex((s) => s.title === 'NP 자아');
    const cpIdx = egoSteps.findIndex((s) => s.title === 'CP 자아');
    expect(npIdx).toBeGreaterThanOrEqual(0);
    expect(npIdx).toBeLessThan(cpIdx);
  });
});