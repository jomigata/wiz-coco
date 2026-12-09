import { buildClientBooklet } from '@/lib/egoOkClientBooklet/content';
import { GUARDED_CLIENT_PROFILE, STEADY_CLIENT_PROFILE } from '@/lib/egoOkClientBooklet/samples';

describe('ego-ok client booklet', () => {
  it('builds 20 pages for both sample profiles', () => {
    for (const profile of [STEADY_CLIENT_PROFILE, GUARDED_CLIENT_PROFILE]) {
      const booklet = buildClientBooklet(profile);
      expect(booklet.pages).toHaveLength(20);
      expect(booklet.pages.map((page) => page.no)).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));
      const text = JSON.stringify(booklet.pages);
      expect(text).toContain(profile.clientName);
      expect(text).not.toContain('추후 작성');
      expect(JSON.stringify(booklet.pages[0])).toContain('glance');
    }
    const guarded = buildClientBooklet(GUARDED_CLIENT_PROFILE);
    const guardedText = JSON.stringify(guarded.pages[0]);
    expect(guardedText).toContain('CP 주도형(A)');
    expect(guardedText).toContain('높은 에너지 사용');
    expect(guardedText).toContain('"value":38');
    expect(guardedText).not.toContain('U형');
    const steadyText = JSON.stringify(buildClientBooklet(STEADY_CLIENT_PROFILE).pages[0]);
    expect(guardedText).toContain('CP/U−');
    expect(guardedText).toContain('FC/I+');
    expect(steadyText).toContain('AC 부족형(C)');
    expect(steadyText).toContain('낮은 에너지 사용');
  });
});
