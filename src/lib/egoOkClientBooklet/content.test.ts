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
    expect(guardedText).toContain('CP (38)');
    expect(guardedText).toContain('NP (18)');
    expect(guardedText).toContain('A (24)');
    expect(guardedText).toContain('FC (16)');
    expect(guardedText).toContain('AC (36)');
    expect(guardedText).not.toContain('CP (A)');
    expect(guardedText).toContain('에너지 7단계 - 높음');
    expect(guardedText).toContain('인생 태도');
    expect(guardedText).toContain('타당도');
    expect(guardedText).toContain('주의');
    expect(guardedText).toContain('이름 : 이서준');
    expect(guardedText).toContain('내마음의 특징');
    expect(guardedText).toContain('CP 에너지가 높습니다.');
    expect(guardedText).toContain('내마음의 영양제');
    expect(guardedText).toContain('NP·FC 에너지를 채웁니다.');
    expect(guardedText).not.toContain('U형');
    const steadyText = JSON.stringify(buildClientBooklet(STEADY_CLIENT_PROFILE).pages[0]);
    expect(guardedText).toContain('CP/U−');
    expect(guardedText).toContain('FC/I+');
    expect(steadyText).toContain('CP (28)');
    expect(steadyText).toContain('에너지가 고르게 퍼져 있습니다.');
    expect(steadyText).toContain('AC 에너지를 채웁니다.');
    expect(steadyText).toContain('AC 부족형(C)');
    expect(steadyText).toContain('정상');
  });
});
