import {
  buildNineStageScaleProfile,
  formatEgogramPlus243LabelChain,
  matchBestPattern44,
  matchBestPattern44Name,
  patternCodeFromNineStageLetters,
} from '@/lib/egoOkPattern44Match';
import type { EgoScaleId } from '@/lib/egoOkScoring';

const sampleScale = {
  label: 'scale',
  max: 50,
  min: 10,
  threeLevel: 'B' as const,
  fiveLevel: 'C' as const,
  positiveRaw: 0,
  negativeRaw: 0,
  negativePercent: 0,
};

function mockEgogram(rawById: Record<EgoScaleId, number>) {
  return (['CP', 'NP', 'A', 'FC', 'AC'] as const).map((id) => ({
    ...sampleScale,
    id,
    raw: rawById[id],
    label: id,
  }));
}

describe('egoOkPattern44Match (9-stage ABC)', () => {
  it('maps raw 30 to stage 5 and letter B on every scale', () => {
    const eg = mockEgogram({ CP: 30, NP: 30, A: 30, FC: 30, AC: 30 });
    const profile = buildNineStageScaleProfile(eg);
    expect(profile.stages.CP).toBe(5);
    expect(profile.letters.NP).toBe('B');
    expect(patternCodeFromNineStageLetters(eg)).toBe('BBBBB');
  });

  it('picks 중용형 / (올B형) for flat B-band profile', () => {
    const eg = mockEgogram({ CP: 30, NP: 30, A: 30, FC: 30, AC: 30 });
    const name = matchBestPattern44Name(eg);
    expect(name).toContain('중용형');
    expect(name).toContain('올B');
  });

  it('picks 원시인형 / (올C형) for low C-band profile', () => {
    const eg = mockEgogram({ CP: 12, NP: 12, A: 12, FC: 12, AC: 12 });
    const name = matchBestPattern44Name(eg);
    expect(name).toContain('원시인형');
  });

  it('does not label B·B+·B·C+·B profile as 올B형 or 중용형', () => {
    const eg = mockEgogram({ CP: 34, NP: 35, A: 30, FC: 21, AC: 30 });
    expect(formatEgogramPlus243LabelChain(eg)).toBe('B+·B+·B·C+·B');
    const matched = matchBestPattern44(eg);
    expect(matched.name).not.toMatch(/올B형/);
    expect(matched.name).not.toMatch(/중용형/);
    expect(matched.name).toContain('호인형');
  });

  it('uses primary title only for display (no 올B subtitle)', () => {
    const eg = mockEgogram({ CP: 30, NP: 30, A: 30, FC: 30, AC: 30 });
    const matched = matchBestPattern44(eg);
    expect(matched.name).toContain('올B');
    expect(matched.name.replace(' / (올B형)', '')).toBe('중용형');
  });
});