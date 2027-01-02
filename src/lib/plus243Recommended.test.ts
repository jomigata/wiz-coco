import {
  buildCounselorPairAndAdultGuidance,
  buildCounselorAdultCoordinationRationale,
  buildFcAcCounselorLineWhenAcHigher,
  buildPlus243StageGuidance,
  buildSelfHelpTherapyScalePlan,
} from '@/lib/egogramManualNineStage';
import { buildEgogramPairInfluence } from '@/lib/egoOkCbaInteraction';
import type { EgoOkScaleScore } from '@/lib/egoOkScoring';
import {
  formatCurrentStageLeadIn,
  formatPlus243PatternLabel,
  isPlus243RecommendedRaw,
  isPlus243RecommendedStage,
  plus243StageAxisRows,
  plus243StageExponentGlyph,
  rawScoreToPlus243Tier,
  buildPattern243Plus,
} from '@/lib/egogram243Plus';
import { buildPlus243InterpretationSections } from '@/lib/egoOkPlus243Interpretation';
import { buildPlus243CounselBrief, counselEnergyExtremeLines } from '@/lib/egoOkPlus243CounselBrief';
import { buildPlus243CounselPage } from '@/lib/egoOkPlus243CounselPage';

const sampleScale = {
  id: 'A' as const,
  label: '어른 자아',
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
  it('30 points is stage 5 and inside recommended 4~6', () => {
    const tier = rawScoreToPlus243Tier(30);
    expect(tier.stage).toBe(5);
    expect(tier.label).toBe('B');
    expect(tier.digitLabel).toBe('B5');
    expect(isPlus243RecommendedStage(tier.stage)).toBe(true);
    expect(isPlus243RecommendedRaw(30)).toBe(true);
  });

  it('maps legacy digit tiers B4A7C3B6B5 to exponent pattern string', () => {
    const digits: Array<{ letter: 'B' | 'A' | 'C'; stage: 3 | 4 | 5 | 6 | 7 }> = [
      { letter: 'B', stage: 4 },
      { letter: 'A', stage: 7 },
      { letter: 'C', stage: 3 },
      { letter: 'B', stage: 6 },
      { letter: 'B', stage: 5 },
    ];
    const code = digits.map((d) => formatPlus243PatternLabel(d)).join('');
    expect(code).toBe('B−AC+B+B');
  });

  it('axis rows pair A+~C- with stages 9~1', () => {
    expect(plus243StageAxisRows().map((row) => `${row.pattern} ${row.stage}`)).toEqual([
      'A+ 9',
      'A− 8',
      'A 7',
      'B+ 6',
      'B 5',
      'B− 4',
      'C+ 3',
      'C 2',
      'C− 1',
    ]);
  });

  it('maps 9 stages to − / circle / + exponent glyphs', () => {
    expect(plus243StageExponentGlyph(1)).toBe('minus');
    expect(plus243StageExponentGlyph(2)).toBe('circle');
    expect(plus243StageExponentGlyph(3)).toBe('plus');
    expect(plus243StageExponentGlyph(4)).toBe('minus');
    expect(plus243StageExponentGlyph(5)).toBe('circle');
    expect(plus243StageExponentGlyph(6)).toBe('plus');
    expect(plus243StageExponentGlyph(7)).toBe('circle');
    expect(plus243StageExponentGlyph(8)).toBe('minus');
    expect(plus243StageExponentGlyph(9)).toBe('plus');
  });

  it('stage lead-in avoids raw score', () => {
    const tier = rawScoreToPlus243Tier(30);
    const lead = formatCurrentStageLeadIn(tier);
    expect(lead).toBe('현재 5단계');
    expect(lead).not.toMatch(/4~6/);
    expect(lead).not.toMatch(/점/);
  });

  it('CP at stage 7 summary uses CP scale id in lead-in not 243+ pattern letter A', () => {
    const cp = { ...sampleScale, id: 'CP' as const, label: 'CP', raw: 38 };
    const plan = buildSelfHelpTherapyScalePlan(cp);
    expect(plan.stage).toBe(7);
    expect(plan.summary).toMatch(/^CP \(7단계\)/);
    expect(plan.summary).not.toMatch(/^A \(7단계\)/);
    expect(plan.summary).toContain('CP가 지나치면');
  });

  it('NP at stage 6 summary uses recommended trait without excess negatives', () => {
    const np = { ...sampleScale, id: 'NP' as const, label: 'NP', raw: 34 };
    const plan = buildSelfHelpTherapyScalePlan(np);
    expect(plan.stage).toBe(6);
    expect(plan.inRecommended).toBe(true);
    expect(plan.summary).toMatch(/NP가 권장구간으로 모성적/);
    expect(plan.summary).not.toMatch(/거절|상단~과잉|4,\s*5,\s*6단계/);
  });

  it('self-help plan for stage 5 includes maintain benefits', () => {
    const plan = buildSelfHelpTherapyScalePlan(sampleScale);
    expect(plan.inRecommended).toBe(true);
    expect(plan.summary).not.toMatch(/권장 밖/);
    expect(plan.guidanceLines.some((l) => l.includes('유지'))).toBe(true);
    expect(plan.guidanceLines.some((l) => l.includes('권장구간'))).toBe(true);
    expect(plan.guidanceLines.some((l) => l.includes('(4,5,6단계)'))).toBe(false);
    expect(plan.counselorTasks.some((l) => l.includes('유지'))).toBe(true);
    expect(plan.clientTherapyExamples.length).toBeGreaterThanOrEqual(3);
    expect(plan.clientTherapyExamples[0]?.playbook.steps.length).toBeGreaterThanOrEqual(3);
  });

  it('stage 5 has maintain only; stage 6 warns on move to 7', () => {
    const g5 = buildPlus243StageGuidance('A', 5);
    expect(g5).toHaveLength(1);
    expect(g5[0]).toMatch(/A ·.*유지/);
    const g6 = buildPlus243StageGuidance('A', 6);
    expect(g6.some((l) => l.includes('7단계'))).toBe(true);
  });

  it('stage 4 warns when stepping down to deficit', () => {
    const hints = buildPlus243StageGuidance('A', 4);
    expect(hints.some((h) => h.includes('3단계'))).toBe(true);
  });

  it('stage 2 still outside recommended after one step up', () => {
    const g = buildPlus243StageGuidance('FC', 2);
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
    expect(fc).toMatch(/7단계|과잉/);
    expect(fc).toMatch(/FC ·.*권장:|FC ·.*주의:/);
  });

  it('CP excess with AC in recommended describes CP only (no blow-up contrast)', () => {
    const stages = { CP: 7 as const, NP: 5 as const, A: 5 as const, FC: 5 as const, AC: 5 as const };
    const text = buildPlus243StageGuidance('CP', 7, stages).join(' ');
    expect(text).toMatch(/비판적 부모\(CP\)는 7단계로 높습니다/);
    expect(text).toMatch(/비판·통제가 과하게 실리는 패턴/);
    expect(text).not.toMatch(/순응하는 아이\(AC\)는 5단계/);
    expect(text).not.toMatch(/참다가 폭발/);
  });

  it('CP excess with AC excess keeps AC out of status lead; overlap caution in 주의 line', () => {
    const stages = { CP: 7 as const, NP: 5 as const, A: 5 as const, FC: 5 as const, AC: 7 as const };
    const lines = buildPlus243StageGuidance('CP', 7, stages);
    const statusLead = lines[0] ?? '';
    expect(statusLead).toMatch(/비판적 부모\(CP\)는 7단계로 높습니다/);
    expect(statusLead).not.toMatch(/순응하는 아이\(AC\)는 7단계/);
    expect(lines.some((l) => l.includes('CP·AC가 함께 과잉') && l.includes('참다가'))).toBe(true);
  });

  it('FC deficit with CP excess and AC recommended mentions FC and CP only', () => {
    const stages = { CP: 7 as const, NP: 5 as const, A: 5 as const, FC: 2 as const, AC: 5 as const };
    const text = buildPlus243StageGuidance('FC', 2, stages).join(' ');
    expect(text).toMatch(/자유로운 아이\(FC\)는 2단계로 낮습니다/);
    expect(text).toMatch(/CP가 7단계로 높아/);
    expect(text).not.toMatch(/순응하는 아이\(AC\)는 5단계/);
    expect(text).not.toMatch(/가정 비교/);
  });

  it('FC deficit at 3 with neg 51%+ weaves polarity before energy raise', () => {
    const stages = { CP: 5 as const, NP: 5 as const, A: 5 as const, FC: 3 as const, AC: 5 as const };
    const text = buildPlus243StageGuidance('FC', 3, stages, '51-60').join(' ');
    expect(text).toMatch(/부정적인 표현·생각을 먼저/);
    expect(text).not.toMatch(/먼저 FC 에너지를 한 단계 키우는 것이 중요/);
  });

  it('FC deficit at 3 with neg 41–50% keeps energy-first raise line', () => {
    const stages = { CP: 5 as const, NP: 5 as const, A: 5 as const, FC: 3 as const, AC: 5 as const };
    const text = buildPlus243StageGuidance('FC', 3, stages, '41-50').join(' ');
    expect(text).toMatch(/먼저 FC 에너지를 한 단계 키우는 것이 중요/);
    expect(text).not.toMatch(/무리하게 키우기보다/);
  });

  it('A excess with FC in recommended skips workaholic trope', () => {
    const stages = { CP: 5 as const, NP: 5 as const, A: 8 as const, FC: 5 as const, AC: 5 as const };
    const text = buildPlus243StageGuidance('A', 8, stages).join(' ');
    expect(text).toMatch(/감정·관계 배려 균형/);
    expect(text).not.toMatch(/일 중독/);
  });

  it('NP deficit with CP in recommended does not assume high CP', () => {
    const stages = { CP: 5 as const, NP: 2 as const, A: 5 as const, FC: 5 as const, AC: 5 as const };
    const text = buildPlus243StageGuidance('NP', 2, stages).join(' ');
    expect(text).toMatch(/양육적 부모\(NP\)는 2단계로 낮습니다/);
    expect(text).toMatch(/NP 에너지를 한 단계 키우/);
    expect(text).not.toMatch(/CP가 높은데 NP가 낮으면/);
    expect(text).not.toMatch(/비판적 부모\(CP\)는 5단계/);
  });

  it('both-deficit CP/NP replaces high-vs-low caution with raise-priority', () => {
    const stages = { CP: 1 as const, NP: 1 as const, A: 5 as const, FC: 5 as const, AC: 5 as const };
    const lines = buildPlus243StageGuidance('NP', 1, stages);
    const text = lines.join('\n');
    expect(text).toMatch(/서로 영향을 주고받을 힘이 약하므로/);
    expect(text).toMatch(/한 단계씩 에너지를 키우는 것이 중요/);
    expect(text).not.toMatch(/CP가 높은데 NP가 낮으면/);

    const egogram = [
      { ...sampleScale, id: 'CP' as const, raw: 14, label: 'CP' },
      { ...sampleScale, id: 'NP' as const, raw: 13, label: 'NP' },
      sampleScale,
      { ...sampleScale, id: 'FC' as const, raw: 28, label: 'FC' },
      { ...sampleScale, id: 'AC' as const, raw: 28, label: 'AC' },
    ];
    const plan = buildSelfHelpTherapyScalePlan(egogram[1]!, egogram);
    expect(plan.guidanceLines.join('\n')).toMatch(/한 단계씩 에너지를 키우는 것이 중요/);
    expect(plan.guidanceLines.join('\n')).not.toMatch(/CP가 높은데 NP가 낮으면/);
  });

  it('all-low pattern balance hint never calls stage≤5 excess or maintain-first', () => {
    // c−c−cc−c− 근사: CP1 NP1 A2 FC1 AC1
    const egogram = [
      { ...sampleScale, id: 'CP' as const, raw: 12, label: 'CP' },
      { ...sampleScale, id: 'NP' as const, raw: 12, label: 'NP' },
      { ...sampleScale, id: 'A' as const, raw: 16, label: 'A' },
      { ...sampleScale, id: 'FC' as const, raw: 12, label: 'FC' },
      { ...sampleScale, id: 'AC' as const, raw: 12, label: 'AC' },
    ];
    const { sections } = buildPlus243InterpretationSections(
      { codeAscii: '', codeLabel: '', byScale: {} as never, groups: {} as never },
      egogram,
      'male',
    );
    const balance = sections['6'] ?? '';
    expect(balance).toMatch(/정리하면/);
    expect(balance).toMatch(/한 단계씩 키우/);
    expect(balance).toMatch(/급선무|먼저/);
    expect(balance).not.toMatch(/과잉 쪽/);
    expect(balance).not.toMatch(/A가 과잉/);
    expect(balance).not.toMatch(/나머지 자아들은 유지 상태로 두고/);
  });

  it('counsel brief for an all-low pattern titles raising energy and skips excess wording', () => {
    const egogram = [
      { ...sampleScale, id: 'CP' as const, raw: 12, label: 'CP' },
      { ...sampleScale, id: 'NP' as const, raw: 12, label: 'NP' },
      { ...sampleScale, id: 'A' as const, raw: 16, label: 'A' },
      { ...sampleScale, id: 'FC' as const, raw: 12, label: 'FC' },
      { ...sampleScale, id: 'AC' as const, raw: 12, label: 'AC' },
    ];
    const brief = buildPlus243CounselBrief(egogram);
    expect(brief.musts[0]?.title).toMatch(/한 단계씩 키우기/);
    expect(brief.topics[0]?.title).toMatch(/한 단계씩 키우기/);
    expect(brief.topics[0]?.evidence).toMatch(/키우기/);
    expect(brief.topics[0]?.counsel).toMatch(/실천/);
    expect(brief.summary).toMatch(/한 단계씩 키우기/);
    expect(brief.musts.map((item) => item.title + item.lines.map((line) => line.text).join('')).join('\n')).not.toMatch(/과잉/);
    expect(brief.scales).toHaveLength(5);
    expect(brief.pairs.map((row) => row.title)).toEqual(['CP ↔ NP', 'FC ↔ AC', 'A 조율']);
    expect(brief.pairs[0]?.counsel).toMatch(/한 단계씩 키웁니다/);
  });

  it('does not raise a stage-6 scale when the pair partner is excess', () => {
    const egogram = [
      { ...sampleScale, id: 'CP' as const, raw: 38, label: 'CP' },
      { ...sampleScale, id: 'NP' as const, raw: 34, label: 'NP' },
      { ...sampleScale, id: 'A' as const, raw: 38, label: 'A' },
      { ...sampleScale, id: 'FC' as const, raw: 30, label: 'FC' },
      { ...sampleScale, id: 'AC' as const, raw: 30, label: 'AC' },
    ];
    const brief = buildPlus243CounselBrief(egogram);
    const cpNp = brief.pairs.find((row) => row.id === 'CP-NP');
    expect(cpNp?.stages).toBe('CP 7 · NP 6');
    expect(cpNp?.influence).toMatch(/비판적 부모\(CP\)의 과한 특성이 먼저 나타나기 쉽습니다/);
    expect(cpNp?.counsel).toMatch(/비판적 부모\(CP\)만 한 단계 낮추고/);
    expect(cpNp?.counsel).toMatch(/양육적 부모\(NP\)는 권장 구간의 맨 위라 그대로 둡니다/);
    expect(cpNp?.counsel).toMatch(/더 올리면 과잉이 됩니다/);
    expect(cpNp?.counsel).not.toMatch(/키웁니다/);
    expect(brief.scales.find((row) => row.id === 'CP')?.focus).toMatch(/비판과 통제/);
    const adult = brief.pairs.find((row) => row.id === 'A');
    expect(adult?.influence).toMatch(/어른 자아\(A\)에서 이성과 판단이 앞서면/);
    expect(adult?.counsel).toMatch(/어른 자아\(A\)는 한 단계만 낮춥니다/);
  });

  it('counsel page for NP-high FC-low N-style profile adds extended NP burnout topic', () => {
    const egogram = [
      { ...sampleScale, id: 'CP' as const, raw: 31, label: 'CP' },
      { ...sampleScale, id: 'NP' as const, raw: 34, label: 'NP' },
      { ...sampleScale, id: 'A' as const, raw: 29, label: 'A' },
      { ...sampleScale, id: 'FC' as const, raw: 23, label: 'FC' },
      { ...sampleScale, id: 'AC' as const, raw: 29, label: 'AC' },
    ];
    const plus = buildPattern243Plus(egogram);
    const page = buildPlus243CounselPage(egogram, plus);
    expect(plus.codeAscii).toMatch(/BB/);
    expect(page.peakLine).toMatch(/NP\(6단계\)/);
    expect(page.weakLine).toMatch(/FC\(3단계\)/);
    expect(page.topics[0]?.title).toMatch(/FC.*올리기/);
    expect(page.topics[0]?.counselPoint).toMatch(/언제 마음이 막히는지/);
    expect(page.topics.some((topic) => topic.title.includes('NP') && topic.extended)).toBe(true);
    expect(page.dynamicsMemos.length).toBeGreaterThan(0);
  });

  it('counsel energy lines avoid duplicating peak and weak when all stages tie', () => {
    const egogram = [
      { ...sampleScale, id: 'CP' as const, raw: 45, label: 'CP' },
      { ...sampleScale, id: 'NP' as const, raw: 44, label: 'NP' },
      { ...sampleScale, id: 'A' as const, raw: 44, label: 'A' },
      { ...sampleScale, id: 'FC' as const, raw: 45, label: 'FC' },
      { ...sampleScale, id: 'AC' as const, raw: 42, label: 'AC' },
    ];
    const brief = buildPlus243CounselBrief(egogram);
    const { peak, weak } = counselEnergyExtremeLines(brief.scales);
    expect(brief.summary).toMatch(/높낮이 차가 없|같은 높이의 과잉/);
    expect(brief.summary).not.toMatch(/가장 잘 쓰는 에너지는 CP.*상대적으로 약한 쪽은 CP/);
    expect(peak).toMatch(/모두 8단계/);
    expect(weak).toMatch(/단계 차 없음/);
    expect(peak).not.toBe(weak);
  });

  it('counsel page keeps phenomenon distinct from dynamics on pair topics', () => {
    const egogram = [
      { ...sampleScale, id: 'CP' as const, raw: 38, label: 'CP' },
      { ...sampleScale, id: 'NP' as const, raw: 34, label: 'NP' },
      { ...sampleScale, id: 'A' as const, raw: 38, label: 'A' },
      { ...sampleScale, id: 'FC' as const, raw: 30, label: 'FC' },
      { ...sampleScale, id: 'AC' as const, raw: 30, label: 'AC' },
    ];
    const page = buildPlus243CounselPage(egogram, buildPattern243Plus(egogram));
    const cpNp = page.topics.find((topic) => topic.title.includes('CP') && topic.title.includes('NP'));
    const adult = page.topics.find((topic) => topic.title.includes('어른 자아'));
    expect(cpNp?.phenomenon).toBeTruthy();
    expect(cpNp?.dynamics).toMatch(/과한 특성/);
    expect(cpNp?.phenomenon).not.toBe(cpNp?.dynamics);
    expect(adult?.phenomenon).toMatch(/결론/);
    expect(adult?.dynamics).toMatch(/이성과 판단이 앞서면/);
    expect(adult?.phenomenon).not.toBe(adult?.dynamics);
  });

  it('A coordination rationale matches stage band for counselor pair card', () => {
    expect(buildCounselorAdultCoordinationRationale(5)).toMatch(/판단·계획·성찰/);
    expect(buildCounselorAdultCoordinationRationale(5)).toMatch(/한 가지 변화/);
    expect(buildCounselorAdultCoordinationRationale(2)).toMatch(/사실 확인·짧게 적기/);
    expect(buildCounselorAdultCoordinationRationale(8)).toMatch(/감정·관계 한 줄/);

    const egogram: EgoOkScaleScore[] = [
      { ...sampleScale, id: 'CP', raw: 30 },
      { ...sampleScale, id: 'NP', raw: 30 },
      { ...sampleScale, id: 'A', raw: 30 },
      { ...sampleScale, id: 'FC', raw: 30 },
      { ...sampleScale, id: 'AC', raw: 30 },
    ];
    const adultLine = buildCounselorPairAndAdultGuidance(egogram).find((l) => l.startsWith('A('));
    expect(adultLine).toMatch(/이는 A\(어른\) 5단계에 맞춘/);
    expect(adultLine).toMatch(/판단·계획·성찰/);
  });

  it('FC↔AC when AC 5 recommended and FC 3 deficit — raise FC, do not lower AC', () => {
    const line = buildFcAcCounselorLineWhenAcHigher(5, 3);
    expect(line).toMatch(/FC 3단계/);
    expect(line).toMatch(/한 단계 키우/);
    expect(line).toMatch(/단계 변화없이, 지금 수준을 유지/);
    expect(line).not.toMatch(/AC 과순응/);

    const cba = buildEgogramPairInfluence('FC', 3, 'AC', 5);
    expect(cba.counsel).toMatch(/FC.*한 단계 키/);
    expect(cba.counsel).toMatch(/AC.*권장 구간을 유지/);

    const egogram: EgoOkScaleScore[] = [
      { ...sampleScale, id: 'CP', raw: 30 },
      { ...sampleScale, id: 'NP', raw: 30 },
      { ...sampleScale, id: 'A', raw: 30 },
      { ...sampleScale, id: 'FC', raw: 20 },
      { ...sampleScale, id: 'AC', raw: 30 },
    ];
    const fcAc = buildCounselorPairAndAdultGuidance(egogram).find((l) => l.startsWith('FC↔AC'));
    expect(fcAc).toBeTruthy();
    expect(fcAc).not.toMatch(/AC 과순응은 한 단계 조절/);
  });
});
