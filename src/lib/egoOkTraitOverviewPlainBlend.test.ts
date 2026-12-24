import { rawScoreToPlus243Tier } from '@/lib/egogram243Plus';
import {
  buildTraitOverviewHeadBlocks,
  buildTraitScaleIntegratedNarrative,
  buildTraitScalePolaritySideLines,
  traitObservationOnly,
} from '@/lib/egoOkTraitOverviewSummary';
import { buildEgogramPolarityRows } from '@/lib/egoOkEgogramPolarity';
import { getManualNineStageBlock } from '@/lib/egogramManualNineStage';
import { sanitizeTraitOverviewPlainText } from '@/lib/egoOkTraitOverviewPlainBlend';
import { applyEgoOkReportPlainWording, softenPlainMiddotEnumerations } from '@/lib/egoOkReportPlainWording';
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

const FORBIDDEN_IN_PLAIN =
  /(?:\b(?:CP|NP|FC|AC)\b|\d+%|\d+점|\d+단계|이고그램|오케이그램|243|N형|V형|M형|평탄형|복합형)/;

describe('trait overview plain blend', () => {
  it('strips jargon from sanitized text', () => {
    expect(sanitizeTraitOverviewPlainText('CP 7단계 긍정 58% 이고그램')).toBe('긍정');
  });

  it('softens middot enumerations for plain trait copy', () => {
    expect(softenPlainMiddotEnumerations('거절할 때 죄책감·남을 기쁘게 하려는 태도가')).toMatch(
      /죄책감이 커지거나 남을/,
    );
    expect(applyEgoOkReportPlainWording('서로를 잠깐씩 끌어당기며')).toBe('서로를 잠깐씩 끌어당기며');
  });

  it('very low energy pattern uses minimal-impact copy', () => {
    const egogram = [
      mockScale('CP', 12, 8, 7),
      mockScale('NP', 12, 7, 8),
      mockScale('A', 14, 8, 8),
      mockScale('FC', 12, 7, 7),
      mockScale('AC', 12, 7, 8),
    ];
    const report = mockReport(egogram);
    const scaleBlocks = egogram.map((s) => ({
      id: s.id,
      title: s.id,
      trait: '',
      strength: '',
      caution: '',
      narrative: { body: '' },
      raw: s.raw,
      plusEntry: { tier: rawScoreToPlus243Tier(s.raw), pattern243Letter: 'B' as const },
    }));
    const blocks = buildTraitOverviewHeadBlocks(report, scaleBlocks);
    expect(blocks.strengths).toMatch(/에너지가 매우 낮아|낮아 일상에서/);
    expect(blocks.weaknesses).toMatch(/영향이 작아|에너지가 낮을 때/);
    expect(blocks.weaknesses).toMatch(/사람과 자신을 바라보는 마음가짐/);
    expect(blocks.weaknesses).not.toMatch(/쪽 성향/);
    expect(blocks.strengths).not.toMatch(/을 쓰려는|하는 려는|·\s*려는/);
  });

  it('head blocks avoid scores and egogram terms', () => {
    const egogram = [
      mockScale('CP', 38, 18, 14),
      mockScale('NP', 30, 20, 16),
      mockScale('A', 34, 22, 18),
      mockScale('FC', 28, 19, 15),
      mockScale('AC', 32, 17, 20),
    ];
    const report = mockReport(egogram);
    const scaleBlocks = egogram.map((s) => ({
      id: s.id,
      title: s.id,
      trait: '',
      strength: '',
      caution: '',
      narrative: { body: '' },
      raw: s.raw,
      plusEntry: { tier: rawScoreToPlus243Tier(s.raw), pattern243Letter: 'B' as const },
    }));
    const blocks = buildTraitOverviewHeadBlocks(report, scaleBlocks);
    expect(blocks.strengths.length).toBeGreaterThan(20);
    expect(blocks.weaknesses.length).toBeGreaterThan(20);
    expect(blocks.strengths).not.toMatch(FORBIDDEN_IN_PLAIN);
    expect(blocks.weaknesses).not.toMatch(FORBIDDEN_IN_PLAIN);
    expect(blocks.strengths).not.toMatch(/이번 검사/);
  });

  it('near-tie parent pair avoids 기준 and hints subtle influence', () => {
    const egogram = [
      mockScale('CP', 33, 18, 13),
      mockScale('NP', 34, 20, 12),
      mockScale('A', 29, 19, 14),
      mockScale('FC', 23, 15, 12),
      mockScale('AC', 29, 16, 15),
    ];
    const report = mockReport(egogram);
    const scaleBlocks = egogram.map((s) => ({
      id: s.id,
      title: s.id,
      trait: '',
      strength: '',
      caution: '',
      narrative: { body: '' },
      raw: s.raw,
      plusEntry: { tier: rawScoreToPlus243Tier(s.raw), pattern243Letter: 'B' as const },
    }));
    const blocks = buildTraitOverviewHeadBlocks(report, scaleBlocks);
    const merged = `${blocks.strengths} ${blocks.weaknesses}`;
    expect(merged).not.toMatch(/기준/);
    expect(merged).toMatch(/한 걸음|잠깐|비슷한 높이/);
    expect(blocks.weaknesses).not.toMatch(/로 고정/);
  });

  it('traitObservationOnly closes NP excess 쉬우므로 as 쉽습니다', () => {
    const manual = getManualNineStageBlock('NP', 8);
    const cleaned = traitObservationOnly(manual.trait);
    expect(cleaned).toMatch(/빼앗기 쉽습니다$/);
    expect(cleaned).not.toMatch(/빼앗기 쉬우$/);
  });

  it('traitObservationOnly closes FC excess 보이므로 as 보일 수 있습니다', () => {
    const manual = getManualNineStageBlock('FC', 8);
    const cleaned = traitObservationOnly(manual.trait);
    expect(cleaned).toMatch(/제멋대로로 보일 수 있습니다$/);
    expect(cleaned).not.toMatch(/로 보$/);
  });

  it('scale integrated narrative uses full sentences without 수도 함께 glitches', () => {
    const egogram = [
      mockScale('CP', 38, 22, 14),
      mockScale('NP', 30, 20, 16),
      mockScale('A', 34, 22, 18),
      mockScale('FC', 28, 19, 15),
      mockScale('AC', 32, 17, 20),
    ];
    const report = mockReport(egogram);
    const scale = egogram[0]!;
    const manual = getManualNineStageBlock('CP', 8);
    const polarityRow = buildEgogramPolarityRows(egogram).find((r) => r.id === 'CP')!;
    const { body } = buildTraitScaleIntegratedNarrative(
      scale,
      manual.trait,
      manual.strengths,
      manual.cautions,
      polarityRow,
      report,
    );
    expect(body).not.toMatch(/수도 함께|쉬우도 함께|보이도 함께|있도 함께/);
    expect(body).not.toMatch(/부정적으로는/);
    const sideLines = buildTraitScalePolaritySideLines(
      scale,
      manual.trait,
      manual.strengths,
      manual.cautions,
      polarityRow,
      report,
    );
    expect(sideLines.negativeLine).toMatch(/부정적으로는 상대는 위축되어/);
    expect(sideLines.negativeLine).toMatch(/경직될 수 있습니다/);
    expect(body.split('\n\n').length).toBeGreaterThanOrEqual(2);
  });
});