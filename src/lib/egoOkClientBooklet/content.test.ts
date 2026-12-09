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
    expect(guardedText).toContain('이서준 / 1986년 / 남 / 2026-12-09');
    expect(guardedText).not.toContain('이름 :');
    expect(guardedText).not.toContain('출생년도');
    expect(guardedText).toContain('이고그램');
    expect(guardedText).toContain('CP 높음: 비판적.지배적');
    expect(guardedText).toContain('NP 낮음: 방임적');
    expect(guardedText).toContain('FC 낮음: 폐쇄적');
    expect(guardedText).toContain('오케이그램');
    expect(guardedText).toContain('타인부정입니다. NP를 키우고 CP 비판은 낮춥니다.');
    expect(guardedText).toContain('자기긍정입니다. FC의 여유를 유지합니다.');
    expect(guardedText).not.toContain('내마음의 특징');
    expect(guardedText).not.toContain('내마음의 영양제');
    expect(guardedText).not.toContain('낮은 척도는 없습니다');
    expect(guardedText).not.toContain('높은 척도는 없습니다');
    expect(guardedText).not.toContain('지킬 규칙');
    expect(guardedText).not.toContain('U형');
    const steadyText = JSON.stringify(buildClientBooklet(STEADY_CLIENT_PROFILE).pages[0]);
    expect(guardedText).toContain('CP/U−');
    expect(guardedText).toContain('FC/I+');
    expect(steadyText).toContain('CP / U- (28 / 20)');
    expect(steadyText).not.toContain('높은 척도는 없습니다');
    expect(steadyText).toContain('AC 낮음: 독단적');
    expect(steadyText).toContain('타인긍정입니다. 수용을 유지합니다.');
    expect(steadyText).toContain('자기긍정입니다. FC의 여유를 유지합니다.');
    expect(steadyText).not.toContain('상대 문장을');
    const evenScales = {
      ...STEADY_CLIENT_PROFILE,
      scales: STEADY_CLIENT_PROFILE.scales.map((scale) => ({ ...scale, raw: 30 })),
      ok: { ...STEADY_CLIENT_PROFILE.ok, selfPlus: 30, selfMinus: 30, otherPlus: 30, otherMinus: 30 },
    };
    const evenText = JSON.stringify(buildClientBooklet(evenScales).pages[0]);
    expect(evenText).not.toContain('높은 척도는 없습니다');
    expect(evenText).not.toContain('낮은 척도는 없습니다');
    expect(evenText).not.toContain('낮음:');
    expect(evenText).toContain('타인 축은 긍정에 가깝습니다.');
    expect(steadyText).toContain('AC 부족형(C)');
    expect(steadyText).toContain('정상');
  });
});
