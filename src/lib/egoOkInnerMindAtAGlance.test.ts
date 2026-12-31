import { describe, expect, it } from 'vitest';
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
    expect(sections[0]!.body).toContain('네 쌍 모두');
  });

  it('mentions rank and counsel flow when gaps exist', () => {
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
    expect(sections[0]!.body).toContain('NP');
    expect(sections[1]!.body).toContain('타인 축');
    expect(sections[1]!.body).toContain('자기 축');
    expect(sections[2]!.body).toContain('NP:');
    expect(sections[2]!.body).toContain('AC:');
  });
});