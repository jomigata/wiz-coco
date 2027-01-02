import {
  buildPolarityAtAGlancePlus243BridgeLine,
  polarityStageNegReadPriority,
  polarityStageNegCounselHint,
} from './egoOkPolarityInterpretationRules';

describe('egoOkPolarityInterpretationRules', () => {
  it('prioritizes stage when energy is deficit and neg is low', () => {
    expect(polarityStageNegReadPriority(2, 'within40')).toBe('stageFirst');
    expect(polarityStageNegCounselHint(2, 'within40')).toMatch(/단계/);
  });

  it('flags both when deficit and neg are high', () => {
    expect(polarityStageNegReadPriority(3, '51-60')).toBe('bothUrgent');
  });

  it('focuses expression when stage is normal and neg is high', () => {
    expect(polarityStageNegReadPriority(5, 'over60')).toBe('negExpressionFirst');
  });

  it('mentions 243+ bridge when scales outside recommended exist', () => {
    const egogram = [
      { id: 'CP', raw: 12, label: 'CP' },
      { id: 'NP', raw: 30, label: 'NP' },
    ] as const;
    const line = buildPolarityAtAGlancePlus243BridgeLine([...egogram]);
    expect(line).toMatch(/243\+ 권장 밖/);
    expect(line).toMatch(/CP/);
  });
});