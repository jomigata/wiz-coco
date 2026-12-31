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
    expect(sections[0]!.lines.join(' ')).toContain('네 축 모두');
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
    expect(sections[0]!.lines.join(' ')).toContain('11% 이상');
    expect(sections[0]!.lines.join(' ')).not.toContain('6% 이상인 축');
    expect(sections[0]!.lines.join(' ')).toContain('AC(강한 불일치)');
    expect(sections[1]!.lines.some((l) => l.includes('NP'))).toBe(true);
    expect(sections[1]!.lines.length).toBeLessThanOrEqual(2);
    expect(sections[2]!.lines.length).toBeLessThanOrEqual(2);
    expect(sections[2]!.lines[0]).toContain('우선 AC·NP');
  });

  it('caps each glance section at two lines', () => {
    const rows = (['CP', 'NP', 'FC', 'AC'] as const).map((egoId, i) =>
      row({
        egoId,
        gapPct: 12 + i * 2,
        band: 'urgent',
        bandLabel: '강한 불일치',
        okMinusEgo: i % 2 === 0 ? -2 : 2,
        watchSignals: [`신호 ${egoId}`],
        counselPoints: [`과제 ${egoId}입니다.`],
      }),
    );
    const sections = buildInnerMindAtAGlanceSections(rows);
    for (const section of sections) {
      expect(section.lines.length).toBeGreaterThan(0);
      expect(section.lines.length).toBeLessThanOrEqual(2);
    }
    const signalBlob = sections[1]!.lines.join(' ');
    expect(signalBlob).toContain('NP');
    expect(signalBlob).toContain('FC');
  });

  it('merges glance caution signals when brief text matches', () => {
    const sharedOuterCaution = '과한 겉맞춤이 폭발적 표출로 이어질 수 있어 강도 조절·위임이 필요합니다.';
    const rows = [
      row({
        egoId: 'CP',
        gapPct: 20,
        band: 'urgent',
        bandLabel: '강한 불일치',
        okMinusEgo: -3,
        caution: sharedOuterCaution,
      }),
      row({
        egoId: 'NP',
        gapPct: 18,
        band: 'urgent',
        bandLabel: '강한 불일치',
        okMinusEgo: -2,
        caution: sharedOuterCaution,
      }),
      row({
        egoId: 'FC',
        gapPct: 14,
        band: 'notice',
        bandLabel: '주의 요함',
        okMinusEgo: 2,
        caution: '스트레스·스탬프가 쌓이기 쉬우니 역할 기대를 줄이고 속마음을 인정하는 대화가 필요합니다.',
      }),
      row({
        egoId: 'AC',
        gapPct: 12,
        band: 'notice',
        bandLabel: '주의 요함',
        okMinusEgo: 1,
        caution: '스트레스·스탬프가 쌓이기 쉬우니 역할 기대를 줄이고 속마음을 인정하는 대화가 필요합니다.',
      }),
    ];
    const signalLines = buildInnerMindAtAGlanceSections(rows)[1]!.lines;
    expect(signalLines.length).toBeLessThanOrEqual(2);
    const blob = signalLines.join(' ');
    expect(blob).toContain('CP·NP(타인)');
    expect(blob).toContain('FC·AC(자기)');
    expect(blob.split('겉맞춤이 과하면').length - 1).toBe(1);
    expect(blob.split('속이 겉보다 커').length - 1).toBe(1);
    expect(blob).toMatch(/다\./);
  });

  it('ends glance signal copy with declarative 다.', () => {
    const rows = (['CP', 'NP', 'FC', 'AC'] as const).map((egoId, i) =>
      row({
        egoId,
        gapPct: 12 + i,
        band: 'urgent',
        bandLabel: '강한 불일치',
        okMinusEgo: i % 2 === 0 ? -2 : 2,
      }),
    );
    const lines = buildInnerMindAtAGlanceSections(rows)[1]!.lines;
    for (const line of lines) {
      for (const clause of line.split(' · ')) {
        const body = clause.includes('—') ? clause.split('—').slice(1).join('—').trim() : clause.trim();
        expect(body.endsWith('다.')).toBe(true);
      }
    }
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
    const overview = buildInnerMindAtAGlanceSections(rows)[0]!.lines.join(' ');
    expect(overview).toContain('조금주의');
    expect(overview).toContain('11% 이상은 없');
  });
});