import {
  buildPlus243StageGuidance,
  buildSelfHelpTherapyScalePlan,
} from '@/lib/egogramManualNineStage';
import {
  formatCurrentStageLeadIn,
  isPlus243RecommendedRaw,
  isPlus243RecommendedStage,
  plus243StageAxisRows,
  plus243StageAxisRowsBetweenScoreTicks,
  plus243StageBoundaryScores,
  plus243StageExponentGlyph,
  rawScoreToPlus243Tier,
} from '@/lib/egogram243Plus';
import { buildPlus243InterpretationSections } from '@/lib/egoOkPlus243Interpretation';

const sampleScale = {
  id: 'A' as const,
  label: '성인 자아',
  raw: 30,
  max: 50,
  min: 10,
  threeLevel: 'B' as const,
  fiveLevel: 'C' as const,
  positiveRaw: 0,
  negativeRaw: 0,
  negativePercent: 0,
};

describe('243+ recommended stage (single source of truth)', () => {
  it('30 points is stage 4 (B+) and inside recommended 3~4', () => {
    const tier = rawScoreToPlus243Tier(30);
    expect(tier.stage).toBe(4);
    expect(tier.label).toBe('B+');
    expect(isPlus243RecommendedStage(tier.stage)).toBe(true);
    expect(isPlus243RecommendedRaw(30)).toBe(true);
  });

  it('stage boundary lines sit at tier mins 17 through 44', () => {
    expect(plus243StageBoundaryScores()).toEqual([17, 24, 30, 37, 44]);
  });

  it('axis rows pair A+~C- with stages 6~1', () => {
    expect(plus243StageAxisRows().map((row) => `${row.pattern} ${row.stage}`)).toEqual([
      'A+ 6',
      'A- 5',
      'B+ 4',
      'B- 3',
      'C+ 2',
      'C- 1',
    ]);
  });

  it('axis rows sit at midpoints between KTAA score ticks', () => {
    const ticks = [0, 10, 16, 23, 29, 36, 43, 50] as const;
    expect(plus243StageAxisRowsBetweenScoreTicks(ticks).map((r) => r.center)).toEqual([
      13, 19.5, 26, 32.5, 39.5, 46.5,
    ]);
    expect(plus243StageAxisRowsBetweenScoreTicks(ticks).map((r) => r.pattern)).toEqual([
      'C-',
      'C+',
      'B-',
      'B+',
      'A-',
      'A+',
    ]);
  });

  it('maps 6 stages to − / + exponent glyphs', () => {
    expect(plus243StageExponentGlyph(1)).toBe('minus');
    expect(plus243StageExponentGlyph(2)).toBe('plus');
    expect(plus243StageExponentGlyph(3)).toBe('minus');
    expect(plus243StageExponentGlyph(4)).toBe('plus');
    expect(plus243StageExponentGlyph(5)).toBe('minus');
    expect(plus243StageExponentGlyph(6)).toBe('plus');
  });

  it('stage lead-in avoids raw score', () => {
    const tier = rawScoreToPlus243Tier(30);
    const lead = formatCurrentStageLeadIn(tier);
    expect(lead).toMatch(/현재 4단계\(권장구간 3~4단계\)/);
    expect(lead).toMatch(/B\+/);
    expect(lead).not.toMatch(/점/);
  });

  it('self-help plan for stage 4 includes maintain benefits', () => {
    const plan = buildSelfHelpTherapyScalePlan(sampleScale);
    expect(plan.inRecommended).toBe(true);
    expect(plan.summary).not.toMatch(/권장 밖/);
    expect(plan.guidanceLines.some((l) => l.includes('유지'))).toBe(true);
    expect(plan.guidanceLines.some((l) => l.includes('3·4'))).toBe(true);
  });

  it('stage 4 warns on move to 5; stage 3 warns on move to 2', () => {
    const g4 = buildPlus243StageGuidance('A', 4);
    expect(g4.some((l) => /A ·.*유지/.test(l))).toBe(true);
    expect(g4.some((l) => l.includes('5단계'))).toBe(true);
    const g3 = buildPlus243StageGuidance('A', 3);
    expect(g3.some((l) => l.includes('2단계'))).toBe(true);
  });

  it('stage 1 still outside recommended after one step up', () => {
    const g = buildPlus243StageGuidance('FC', 1);
    expect(g.some((l) => l.includes('권장:') && l.includes('아직 부족'))).toBe(true);
  });

  it('243+ FC excess uses stage guidance', () => {
    const egogram = [
      { ...sampleScale, id: 'CP' as const, raw: 28, label: 'CP' },
      { ...sampleScale, id: 'NP' as const, raw: 28, label: 'NP' },
      sampleScale,
      { ...sampleScale, id: 'FC' as const, raw: 38, label: 'FC' },
      { ...sampleScale, id: 'AC' as const, raw: 28, label: 'AC' },
    ];
    const { sections } = buildPlus243InterpretationSections(
      { codeAscii: '', codeLabel: '', byScale: {} as never, groups: {} as never },
      egogram,
      'male',
    );
    const fc = sections['4'] ?? '';
    expect(fc).not.toMatch(/\d+점/);
    expect(fc).toMatch(/5단계|과잉/);
    expect(fc).toMatch(/FC ·.*권장:|FC ·.*주의:/);
  });
});
