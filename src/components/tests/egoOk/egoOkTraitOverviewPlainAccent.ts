import {
  EGO_OK_REPORT_ACCENT,
  plus243KeyAccentPaletteDark,
} from '@/components/tests/egoOk/egoOkReportTextAccent';

/**
 * 전체적인 성격특성 · 장점/단점 — `egoOkTraitOverviewPlainBlend` 쉬운 말 전용.
 * (자아 코드·%·단계는 본문에서 제거되므로 Plus243KeyText 토큰과 분리)
 */
const TRAIT_PLAIN_PHRASE_SOURCE =
  '원칙과 규칙|규칙과 약속|책임감|비판과 통제|옳고 그름|마음의 안전감|공감과 격려|차분히 판단|합리적으로 선택|즉흥과 충동|약속과 책임|자기비하와 순응|규칙 감각|숨 고르기|에너지가 낮을 때|에너지가 전반적으로|표현 조절|몸과 마음';

const TRAIT_PLAIN_WORD_SOURCE =
  '원칙|규칙|책임|질서|비판|통제|경직|유연|온기|배려|돌보|공감|격려|거절|소진|서운|사실|판단|합리|감정|일만|창의|즐거|표현|충동|약속|쾌락|협력|맞춤|눈치|순응|자기비하|자존감|균형|조율|추진력|유연함|강점|따뜻함|위축|방어적|욕구|경계|스트레스|지치|부담|극단|차갑|뚜렷|들쭉날쭉|관계|태도|마음|에너지|결정|만족|놀이|밀어붙|의심|실망|소중히|부족함|헷갈릴';

export const TRAIT_OVERVIEW_PLAIN_ACCENT_TOKEN = new RegExp(
  `${TRAIT_PLAIN_PHRASE_SOURCE}|${TRAIT_PLAIN_WORD_SOURCE}`,
  'g',
);

export function traitOverviewPlainAccentTone(token: string): string | undefined {
  const p = plus243KeyAccentPaletteDark();
  const t = token.trim();
  if (!t) return undefined;

  if (/원칙|규칙|책임|질서|비판|통제|경직|옳고 그름/.test(t)) return p.cp;
  if (/돌보|공감|격려|배려|온기|따뜻|마음의 안전|거절|서운|소진/.test(t)) return p.np;
  if (/사실|판단|합리|조율|차분|일만|결정|생각/.test(t)) return p.a;
  if (/창의|즐거|표현|감정|충동|즉흥|쾌락|추진|놀이|밀어붙/.test(t)) return p.fc;
  if (/협력|맞춤|눈치|순응|자기비하|자존감|욕구|맞추/.test(t)) return p.ac;

  if (/유연|균형|강점|뚜렷|소중히|관계/.test(t)) return p.ok;
  if (/위축|방어|부담|극단|차갑|스트레스|지치|헷갈|의심|실망|부족함|들쭉날쭉/.test(t)) return p.high;
  if (/에너지|태도|마음|숨 고르기|몸과 마음|표현 조절/.test(t)) return EGO_OK_REPORT_ACCENT.stage;

  if (t === '유연성') return p.cp;
  if (t === '만족') return p.np;

  return undefined;
}