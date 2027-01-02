import {
  buildPolarityEnergyCoordinationCounselLine,
  buildPolarityEnergyCoordinationGlanceClause,
  needsPolarityEnergyCoordinationNote,
  polarityEnergyCoordinationPriority,
} from './egoOkPolarityEnergyCoordination';

describe('egoOkPolarityEnergyCoordination', () => {
  it('skips note when stage is recommended even if negativity is high', () => {
    expect(needsPolarityEnergyCoordinationNote(55, 5)).toBe(false);
    expect(buildPolarityEnergyCoordinationCounselLine('FC', 55, 5)).toBeNull();
  });

  it('uses energyFirst for deficit stage and high negativity', () => {
    expect(polarityEnergyCoordinationPriority(3)).toBe('energyFirst');
    const line = buildPolarityEnergyCoordinationCounselLine('CP', 44, 3);
    expect(line).toMatch(/먼저 상담/);
    expect(line).toMatch(/에너지/);
  });

  it('uses together for excess stage and high negativity', () => {
    expect(polarityEnergyCoordinationPriority(8)).toBe('together');
    const clause = buildPolarityEnergyCoordinationGlanceClause('FC', 52, 8);
    expect(clause).toMatch(/같이 다룬다/);
  });
});