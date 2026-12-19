import { splitLinkageImpactLead } from '@/lib/egoOkLinkageImpactLead';

describe('splitLinkageImpactLead', () => {
  it('parses standard counsel impact lead', () => {
    const body = 'A의 과잉 부정 특성이 AC(5단계)에 스며들기 쉽습니다.';
    const parsed = splitLinkageImpactLead(`A 7단계 · AC 5단계 — ${body}`);
    expect(parsed).not.toBeNull();
    expect(parsed!.left).toEqual({ id: 'A', stage: 7 });
    expect(parsed!.right).toEqual({ id: 'AC', stage: 5 });
    expect(parsed!.body).toBe(body);
  });

  it('returns null when lead format does not match', () => {
    expect(splitLinkageImpactLead('CP는 5단계, NP는 4단계입니다.')).toBeNull();
  });
});