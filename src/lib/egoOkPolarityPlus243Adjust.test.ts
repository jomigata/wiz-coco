import {
  classifyPolarityPlus243AdjustKind,
  describePolarityPlus243AdjustmentCounsel,
  describeStatusScaleEnergyRaiseLine,
  statusEnergyWordingUsesPolarity,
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

  it('status polarity weave only from 51% bands', () => {
    expect(statusEnergyWordingUsesPolarity('41-50')).toBe(false);
    expect(statusEnergyWordingUsesPolarity('51-60')).toBe(true);
    expect(statusEnergyWordingUsesPolarity('over60')).toBe(true);
  });

  it('status raise line ties deficit + high neg (51%+) to polarity before energy', () => {
    const line = describeStatusScaleEnergyRaiseLine('FC', 3, '51-60');
    expect(line).toMatch(/부정적인 표현·생각을 먼저/);
    expect(line).toMatch(/51%/);
    expect(line).not.toMatch(/먼저 FC 에너지를 한 단계 키우는 것이 중요/);
  });

  it('status raise line at 41–50% keeps energy-first raise wording', () => {
    const line = describeStatusScaleEnergyRaiseLine('FC', 3, '41-50');
    expect(line).toMatch(/먼저 FC 에너지를 한 단계 키우는 것이 중요/);
    expect(line).not.toMatch(/무리하게 키우기보다/);
  });

  it('status raise line ties deficit + low neg to energy first', () => {
    const line = describeStatusScaleEnergyRaiseLine('FC', 3, 'within40');
    expect(line).toMatch(/먼저 FC 에너지를 한 단계 키우는 것이 중요/);
    expect(line).toMatch(/부정적인 표현·생각을 짧게만/);
  });
});