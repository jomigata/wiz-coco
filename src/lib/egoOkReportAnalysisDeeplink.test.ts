import { parseEgoOkAnalysisDeeplink } from '@/lib/egoOkReportAnalysisDeeplink';

describe('egoOkReportAnalysisDeeplink', () => {
  it('parses polarity and inner ego hash', () => {
    expect(parseEgoOkAnalysisDeeplink('#ego-ok-analysis=polarity:CP')).toEqual({
      tab: 'polarity',
      egoId: 'CP',
    });
    expect(parseEgoOkAnalysisDeeplink('#ego-ok-analysis=inner:NP')).toEqual({
      tab: 'inner',
      egoId: 'NP',
    });
  });

  it('rejects invalid hash', () => {
    expect(parseEgoOkAnalysisDeeplink('#ego-ok-analysis=polarity:XX')).toBeNull();
    expect(parseEgoOkAnalysisDeeplink('#other')).toBeNull();
  });

});