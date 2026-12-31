import {
  buildInnerMindAtAGlanceSections,
  type InnerMindAnalysisRow,
} from './egoOkInnerMind';

function row(partial: Partial<InnerMindAnalysisRow> & Pick<InnerMindAnalysisRow, 'egoId'>): InnerMindAnalysisRow {
  return {
    okId: 'U-',
    okShort: 'U−',
    egoShort: partial.egoId,
    egoScore: 30,
    okScore: 30,
    okMinusEgo: 0,
    summary: '요약',
    caution: '',
    absGap: 0,
    gapPct: 0,
    band: 'aligned',
    bandLabel: '동일수준',
    egoLabel: partial.egoId,
    egoShort: partial.egoId,
    watchSignals: ['겉·속 균형'],
    counselPoints: ['유지'],
    ...partial,
  } as InnerMindAnalysisRow;
}

describe('buildInnerMindAtAGlanceSections', () => {
  it('returns three sections for four pairs', () => {
    const rows = (['CP', 'NP', 'FC', 'AC'] as const).map((egoId) => row({ egoId }));
    const sections = buildInnerMindAtAGlanceSections(rows);
    expect(sections.map((s) => s.key)).toEqual(['overview', 'signals', 'counsel']);
    expect(sections[0]!.body).toContain('네 축 모두');
  });

  it('prioritizes 11%+ axes and problem-oriented copy', () => {
    const rows = [
      row({ egoId: 'CP', gapPct: 4, band: 'aligned', bandLabel: '동일수준' }),
      row({
        egoId: 'NP',
        gapPct: 14,
        band: 'notice',
        bandLabel: '주의 요함',
        okMinusEgo: 2,
        watchSignals: ['속이 겉보다 높음'],
        counselPoints: ['대화를 먼저 합니다.'],
      }),
      row({ egoId: 'FC', gapPct: 4, band: 'aligned', bandLabel: '동일수준' }),
      row({
        egoId: 'AC',
        gapPct: 20,
        band: 'urgent',
        bandLabel: '강한 불일치',
        okMinusEgo: -3,
        watchSignals: ['겉이 속보다 높음'],
        counselPoints: ['거절 연습을 정합니다.'],
      }),
    ];
    const sections = buildInnerMindAtAGlanceSections(rows);
    expect(sections[0]!.body).toContain('11% 이상');
    expect(sections[0]!.body).not.toContain('6% 이상인 축');
    expect(sections[0]!.body).toContain('AC(강한 불일치)');
    expect(sections[1]!.bullets?.some((line) => line.includes('NP'))).toBe(true);
    expect(sections[2]!.body).toContain('우선 AC·NP');
  });

  it('groups identical caution lines across axes in signal bullets', () => {
    const same = '과한 겉맞춤이 폭발적 표출로 이어질 수 있어 강도 조절·위임이 필요합니다.';
    const rows = [
      row({ egoId: 'CP', gapPct: 18, band: 'urgent', bandLabel: '강한 불일치', caution: same }),
      row({ egoId: 'AC', gapPct: 16, band: 'urgent', bandLabel: '강한 불일치', caution: same }),
    ];
    const signals = buildInnerMindAtAGlanceSections(rows).find((s) => s.key === 'signals');
    expect(signals?.bullets).toHaveLength(1);
    expect(signals?.bullets?.[0]).toContain('CP');
    expect(signals?.bullets?.[0]).toContain('AC');
  });

  it('describes mild-only gaps without 11% priority list', () => {
    const rows = (['CP', 'NP', 'FC', 'AC'] as const).map((egoId) =>
      row({
        egoId,
        gapPct: 8,
        band: 'mild',
        bandLabel: '조금주의',
        okMinusEgo: 1,
        watchSignals: ['가벼운 어긋남'],
        counselPoints: ['짧게 확인합니다.'],
      }),
    );
    const overview = buildInnerMindAtAGlanceSections(rows)[0]!.body;
    expect(overview).toContain('조금주의');
    expect(overview).toContain('11% 이상은 없');
  });
});