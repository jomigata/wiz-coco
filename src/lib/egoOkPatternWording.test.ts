import { sanitizeEgoOkPatternCopy } from '@/lib/egoOkPatternWording';
import { formatPattern44DisplayName } from '@/lib/egoOkPattern44Match';

describe('egoOkPatternWording', () => {
  it('replaces legacy autism-type labels with FC deficit wording', () => {
    expect(sanitizeEgoOkPatternCopy('자폐증형 혹은 FC결핍형')).toBe('FC 결핍형');
    expect(sanitizeEgoOkPatternCopy('전체적으로 자폐증형 형태의 사람입니다.')).toBe(
      '전체적으로 FC 결핍형 형태의 사람입니다.',
    );
    expect(sanitizeEgoOkPatternCopy('자폐적인 경향')).toBe('폐쇄적인 경향');
  });

  it('formats 44-pattern display name without legacy title', () => {
    expect(formatPattern44DisplayName('FC 결핍형 / (FC결핍형)')).toBe('FC 결핍형');
    expect(formatPattern44DisplayName('자폐증형 / (FC결핍형)')).toBe('FC 결핍형');
  });
});