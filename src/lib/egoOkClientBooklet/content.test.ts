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
    expect(guardedText).toContain('CP / U- (38 / 35)');
    expect(guardedText).toContain('NP / U+ (18 / 14)');
    expect(guardedText).toContain('A (24)');
    expect(guardedText).toContain('FC / I+ (16 / 40)');
    expect(guardedText).toContain('AC / I- (36 / 12)');
    expect(guardedText).not.toContain('CP (A)');
    expect(guardedText).toContain('이고그램 7단계 - 높음');
    expect(guardedText).not.toContain('에너지 7단계');
    expect(guardedText).toContain('인생 태도');
    expect(guardedText).toContain('타당도');
    expect(guardedText).toContain('주의');
    expect(guardedText).toContain('이름 : 이서준');
    expect(guardedText).toContain('내마음의 특징');
    expect(guardedText).toContain('CP 높음: 기준이 선명합니다.');
    expect(guardedText).toContain('NP 낮음: 거리가 먼저입니다.');
    expect(guardedText).toContain('FC 낮음: 신중합니다.');
    expect(guardedText).toContain('내마음의 영양제');
    expect(guardedText).toContain('CP: 지킬 규칙 하나만 남깁니다.');
    expect(guardedText).toContain('NP: 인정 한 문장을 보탭니다.');
    expect(guardedText).not.toContain('타인긍정');
    expect(guardedText).not.toContain('자기긍정 I+');
    expect(guardedText).not.toContain('U형');
    const steadyText = JSON.stringify(buildClientBooklet(STEADY_CLIENT_PROFILE).pages[0]);
    expect(guardedText).toContain('CP/U−');
    expect(guardedText).toContain('FC/I+');
    expect(steadyText).toContain('CP / U- (28 / 20)');
    expect(steadyText).toContain('높은 척도는 없습니다.');
    expect(steadyText).toContain('AC 낮음: 자기 속도를 지킵니다.');
    expect(steadyText).toContain('AC: 상대 문장을 한 번 되풀이합니다.');
    expect(steadyText).toContain('AC 부족형(C)');
    expect(steadyText).toContain('정상');
  });
});
