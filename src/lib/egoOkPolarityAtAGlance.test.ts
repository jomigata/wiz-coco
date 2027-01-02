import type { EgogramPolarityRow } from './egoOkEgogramPolarity';
import { buildPolarityAtAGlanceSections } from './egoOkPolarityAtAGlance';

function polarityRow(
  partial: Partial<EgogramPolarityRow> & Pick<EgogramPolarityRow, 'id' | 'negativePct' | 'band'>,
): EgogramPolarityRow {
  return {
    label: partial.id,
    positiveRaw: 15,
    negativeRaw: 10,
    total: 25,
    positivePct: 60,
    bandLabel: partial.band,
    strengths: ['긍정'],
    cautions: ['부정 주의 문장입니다.'],
    remedies: ['대안 말 한 문장을 연습합니다.'],
    positivePctExplain: '',
    negativePctExplain: '',
    scaleLikertContext: '',
    plus243Stage: 5,
    plus243InRecommended: true,
    plus243AdjustCounselLine: 'CP 5단계는 권장 에너지(4~6)이고 부정 40% 이하이므로 이 축은 유지한다.',
    plus243AdjustMetricLines: ['CP 5단계·부정 % 모두 괜찮다. 이 축은 유지한다.'],
    ...partial,
  } as EgogramPolarityRow;
}

describe('buildPolarityAtAGlanceSections', () => {
  it('returns three sections for five egos', () => {
    const rows = (['CP', 'NP', 'A', 'FC', 'AC'] as const).map((id) =>
      polarityRow({ id, negativePct: 30, band: 'within40' }),
    );
    const sections = buildPolarityAtAGlanceSections(rows);
    expect(sections.map((s) => s.key)).toEqual(['overview', 'signals', 'counsel']);
    expect(sections[0]!.lines.join(' ')).toContain('다섯 자아');
  });

  it('prioritizes 51%+ egos in overview and counsel', () => {
    const rows = [
      polarityRow({ id: 'CP', negativePct: 35, band: 'within40' }),
      polarityRow({ id: 'NP', negativePct: 43, band: '41-50' }),
      polarityRow({ id: 'A', negativePct: 30, band: 'within40' }),
      polarityRow({
        id: 'FC',
        negativePct: 52,
        band: '51-60',
        cautions: ['부정 진술이 긍정보다 우세합니다.'],
      }),
      polarityRow({ id: 'AC', negativePct: 48, band: '41-50' }),
    ];
    const sections = buildPolarityAtAGlanceSections(rows);
    expect(sections[0]!.lines.join(' ')).toContain('51% 이상');
    expect(sections[0]!.lines.join(' ')).toContain('FC(강한 주의)');
    expect(sections[1]!.lines.some((l) => l.includes('FC'))).toBe(true);
    expect(sections[2]!.lines[0]).toContain('FC');
    for (const section of sections) {
      expect(section.lines.length).toBeLessThanOrEqual(2);
    }
  });

  it('uses mild-only copy when no axis is 51%+', () => {
    const rows = [
      polarityRow({ id: 'CP', negativePct: 42, band: '41-50' }),
      polarityRow({ id: 'NP', negativePct: 30, band: 'within40' }),
      polarityRow({ id: 'A', negativePct: 35, band: 'within40' }),
      polarityRow({ id: 'FC', negativePct: 44, band: '41-50' }),
      polarityRow({ id: 'AC', negativePct: 28, band: 'within40' }),
    ];
    const sections = buildPolarityAtAGlanceSections(rows);
    expect(sections[0]!.lines.join(' ')).toContain('주의');
    expect(sections[0]!.lines.join(' ')).not.toMatch(/우선 부정 51% 이상/);
    expect(sections[1]!.lines.join(' ')).toContain('51% 이상은 없다');
  });

  it('ends glance copy with 다. tone', () => {
    const rows = [
      polarityRow({ id: 'CP', negativePct: 58, band: '51-60' }),
      polarityRow({ id: 'NP', negativePct: 30, band: 'within40' }),
      polarityRow({ id: 'A', negativePct: 30, band: 'within40' }),
      polarityRow({ id: 'FC', negativePct: 30, band: 'within40' }),
      polarityRow({ id: 'AC', negativePct: 30, band: 'within40' }),
    ];
    const blob = buildPolarityAtAGlanceSections(rows)
      .flatMap((s) => s.lines)
      .join(' ');
    expect(blob).not.toMatch(/…/);
    expect(blob).toMatch(/다\./);
  });
});