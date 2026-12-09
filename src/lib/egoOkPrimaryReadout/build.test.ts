import { buildPrimaryReadout } from '@/lib/egoOkPrimaryReadout/build';
import { GUARDED_CLIENT_PROFILE, STEADY_CLIENT_PROFILE } from '@/lib/egoOkClientBooklet/samples';

describe('ego-ok primary readout', () => {
  it('fills validity, egogram, and finding rows for both cases', () => {
    for (const profile of [STEADY_CLIENT_PROFILE, GUARDED_CLIENT_PROFILE]) {
      const report = buildPrimaryReadout(profile);
      expect(report.validityRows).toHaveLength(4);
      expect(report.egoRows).toHaveLength(5);
      expect(report.findings.length).toBeGreaterThanOrEqual(6);
      const text = JSON.stringify(report);
      expect(text).not.toContain('추후 작성');
      expect(text).toContain(profile.clientName);
    }
    const guarded = buildPrimaryReadout(GUARDED_CLIENT_PROFILE);
    expect(guarded.validityRows.find((row) => row.code === 'L')?.value).toBe('12/15');
    expect(guarded.loudId).toBe('CP');
  });
});
