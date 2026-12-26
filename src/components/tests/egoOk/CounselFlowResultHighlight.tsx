'use client';

import { renderReportTextWithAccentCap } from '@/components/tests/egoOk/egoOkReportAccentRender';
import { normalizeReportProse } from '@/lib/egoOkReportProseFormat';

/** 상담 순서 — 결과 한 줄 강조 (타당도·단계·자아·인생태도 등) */
const COUNSEL_FLOW_RESULT_TOKEN =
  /(무효|재검사 권고|재검사·면담 우선|주의 구간 확인|조건부 해석|유효한 프로파일|정상|겉·속 불일치|부정성|자기·타인 축|강한 불일치|긴급관심|주의관심|주의 요함|조금주의|동일수준|5쌍 동일수준|자율 실천 1가지|자타긍정|자타부정|타인긍정|타인부정|자기긍정|자기부정|자타평평형|CP|NP|FC|AC|(?<![A-Za-z])A(?![A-Za-z])|[0-9]+단계|차이 [0-9]+%|±[0-9]+%|\+[0-9]+%|−[0-9]+%)/g;

function counselFlowResultTone(token: string): string | undefined {
  if (token === '무효' || token === '재검사 권고' || token === '재검사·면담 우선') {
    return '#f87171';
  }
  if (token === '주의 구간 확인') return '#facc15';
  if (token === '정상' || token === '유효한 프로파일') return '#34d399';
  if (token === '조건부 해석' || token === '주의 요함' || token === '조금주의') return '#facc15';
  if (token === '강한 불일치' || token === '긴급관심') return '#fb923c';
  if (token === '주의관심' || token === '부정성') return '#facc15';
  if (token === '5쌍 동일수준') return '#94a3b8';
  if (token === '동일수준') return '#94a3b8';
  if (
    token === '자타긍정' ||
    token === '타인긍정' ||
    token === '자기긍정' ||
    token === '자타평평형'
  ) {
    return '#4ade80';
  }
  if (token === '자타부정' || token === '타인부정' || token === '자기부정') {
    return '#f87171';
  }
  if (token === 'CP') return '#fb7185';
  if (token === 'NP') return '#34d399';
  if (token === 'A') return '#38bdf8';
  if (token === 'FC') return '#fbbf24';
  if (token === 'AC') return '#a78bfa';
  if (/^[0-9]+단계$/.test(token)) return '#fbbf24';
  if (/차이 [0-9]+%/.test(token) || /^[±+\−][0-9]+%$/.test(token)) return '#e2e8f0';
  return undefined;
}

export function CounselFlowResultHighlight({ text }: { text: string }) {
  const prose = normalizeReportProse(text).replace(/\n+/g, ' ');
  return (
    <>
      {renderReportTextWithAccentCap(prose, COUNSEL_FLOW_RESULT_TOKEN, counselFlowResultTone, {
        keyPrefix: 'cfr',
        maxPerSentence: 12,
      })}
    </>
  );
}