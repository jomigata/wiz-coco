import {
  explainEgogramPolarityLikert,
  formatEgogramPoleSharePhrase,
  likertLabelForValue,
} from '@/lib/egoOkLikertInterpretation';

describe('egoOkLikertInterpretation', () => {
  it('maps likert values to UI labels', () => {
    expect(likertLabelForValue(5)).toBe('A 매우 그런 편이다');
    expect(likertLabelForValue(4)).toBe('B 그런 편이다');
    expect(likertLabelForValue(3)).toBe('C 보통이다');
    expect(likertLabelForValue(2)).toBe('D 아닌 편이다');
    expect(likertLabelForValue(1)).toBe('E 거의 아니다');
  });

  it('explains polarity pct from raw sums', () => {
    const ex = explainEgogramPolarityLikert('CP', 20, 10, 67, 33);
    expect(ex.positivePctExplain).toContain('67%(20점)');
    expect(ex.negativePctExplain).toContain('33%(10점)');
    expect(ex.scaleContext).toContain('CP');
  });

  it('formats pole share with percent before points in parens', () => {
    expect(formatEgogramPoleSharePhrase('부정', 56, 20)).toBe('부정 56%(20점)');
  });
});
