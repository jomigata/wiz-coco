import {
  classifyPolarityPlus243AdjustKind,
  describePolarityPlus243AdjustmentCounsel,
  describePolarityPlus243AdjustmentMetricLines,
} from './egoOkPolarityPlus243Adjust';

describe('polarityPlus243 adjust counsel', () => {
  it('maps recommended stage + low neg to maintain', () => {
    expect(classifyPolarityPlus243AdjustKind(5, 'within40')).toBe('maintain');
    const line = describePolarityPlus243AdjustmentCounsel('CP', 5, 'within40');
    expect(line).toMatch(/유지/);
  });

  it('maps recommended + mid neg to polarity prevent', () => {
    expect(classifyPolarityPlus243AdjustKind(5, '41-50')).toBe('polarity_prevent');
  });

  it('maps recommended + high neg to polarity first', () => {
    expect(classifyPolarityPlus243AdjustKind(4, '51-60')).toBe('polarity_first');
  });

  it('maps deficit stage + high neg to polarity first (speech before energy push)', () => {
    expect(classifyPolarityPlus243AdjustKind(2, '51-60')).toBe('polarity_first');
    const line = describePolarityPlus243AdjustmentCounsel('NP', 2, '51-60');
    expect(line).toMatch(/부정적인 표현·생각을 먼저 본다/);
    expect(line).toMatch(/243\+패턴 \(2단계\)의 에너지는 그다음에 함께 맞춘다/);
    expect(line).not.toMatch(/먼저다/);
    const metric = describePolarityPlus243AdjustmentMetricLines('FC', 3, 'over60');
    expect(metric).toHaveLength(2);
    expect(metric[0]).toMatch(/부정적인 표현·생각을 먼저 본다/);
    expect(metric[1]).toMatch(/243\+패턴 \(3단계\)/);
  });

  it('maps deficit stage + low neg to energy first', () => {
    expect(classifyPolarityPlus243AdjustKind(3, 'within40')).toBe('energy_first');
  });

  it('maps peak stage + high neg to both', () => {
    expect(classifyPolarityPlus243AdjustKind(8, 'over60')).toBe('both');
  });

  it('maps peak stage + low neg to energy primary', () => {
    expect(classifyPolarityPlus243AdjustKind(9, 'within40')).toBe('energy_primary');
  });
});