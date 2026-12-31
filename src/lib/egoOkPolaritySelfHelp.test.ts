import { buildEgogramPolarityRows } from './egoOkEgogramPolarity';
import { buildPolarityRowClientTherapyExample } from './egoOkSelfHelpTherapySupplementary';
import type { EgoOkScaleScore } from './egoOkScoring';

function stubScale(id: EgoOkScaleScore['id'], negativeRaw: number, positiveRaw: number): EgoOkScaleScore {
  return {
    id,
    label: id,
    raw: 30,
    max: 50,
    min: 10,
    negativeRaw,
    positiveRaw,
  } as EgoOkScaleScore;
}

function assertPolarityCopyEndsWithDa(blob: string) {
  expect(blob).not.toContain('…');
  expect(blob).toMatch(/다\./);
}

describe('buildPolarityRowClientTherapyExample', () => {
  it('matches self-help tab copy shape and links counsel lead', () => {
    const egogram = (['CP', 'NP', 'A', 'FC', 'AC'] as const).map((id) =>
      stubScale(id, id === 'FC' ? 14 : 8, id === 'FC' ? 11 : 17),
    );
    const fc = buildEgogramPolarityRows(egogram).find((r) => r.id === 'FC')!;
    const interpret =
      '이번 검사 FC 5단계는 부정 56%(16점)로 권장구간 40%이하와 차이가 부정 +16%로 강한 주의입니다';
    const example = buildPolarityRowClientTherapyExample(fc, interpret);
    expect(example.title).toMatch(/^FC · 부정 \d+% —/);
    expect(example.title).not.toMatch(/FC\(FC\)/);
    assertPolarityCopyEndsWithDa(example.title);
    expect(example.playbook.scenarios.length).toBeGreaterThan(0);
    expect(example.playbook.steps.some((s) => s.includes('대신 할 말 예시'))).toBe(true);
    const blob = [
      example.playbook.purpose,
      example.playbook.topicSummary,
      ...example.playbook.steps,
    ].join(' ');
    assertPolarityCopyEndsWithDa(blob);
  });

  it('includes script-like dialogue and action beats in practical scenarios', () => {
    const egogram = (['CP', 'NP', 'A', 'FC', 'AC'] as const).map((id) =>
      stubScale(id, id === 'AC' ? 11 : 8, id === 'AC' ? 9 : 17),
    );
    const ac = buildEgogramPolarityRows(egogram).find((r) => r.id === 'AC')!;
    expect(ac.negativePct).toBeGreaterThanOrEqual(46);
    const example = buildPolarityRowClientTherapyExample(ac);
    expect(example.playbook.scenarios.length).toBeGreaterThanOrEqual(2);
    const daily = example.playbook.scenarios.find((s) => /직장|일상/.test(s.heading));
    expect(daily).toBeDefined();
    const speakers = daily!.beats.map((b) => b.speaker).filter(Boolean);
    expect(speakers).toContain('상대');
    expect(daily!.beats.length).toBeGreaterThanOrEqual(5);
    const counsel = example.playbook.scenarios.find((s) => s.heading.includes('상담실'));
    expect(counsel?.beats.some((b) => b.speaker === '상담사')).toBe(true);
    const scenarioBlob = example.playbook.scenarios
      .flatMap((s) => s.beats.map((b) => `${b.direction ?? ''} ${b.line ?? ''}`))
      .join(' ');
    expect(scenarioBlob).not.toMatch(/이번 검사/);
    expect(scenarioBlob).not.toMatch(/16점/);
    expect(scenarioBlob).toContain('일정이 꽉 차서');
  });

  it('uses mild-focus copy for 41–45% band without ellipsis', () => {
    const egogram = (['CP', 'NP', 'A', 'FC', 'AC'] as const).map((id) =>
      stubScale(id, id === 'CP' ? 9 : 6, id === 'CP' ? 11 : 14),
    );
    const cp = buildEgogramPolarityRows(egogram).find((r) => r.id === 'CP')!;
    expect(cp.band).toBe('41-45');
    const example = buildPolarityRowClientTherapyExample(cp);
    expect(example.title).toContain('경미함을 알리고');
    expect(example.title).not.toContain('…');
    expect(example.playbook.purpose).toContain('경미');
    assertPolarityCopyEndsWithDa(example.playbook.topicSummary);
  });
});