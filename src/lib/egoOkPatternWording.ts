/**
 * 이고-오케이 패턴·리포트 표기 — 의학적 오해 소지가 있는 구 용어 정제
 * @see docs/internal-materials/ego-ok/pattern-wording-ko.md
 */

const REPLACEMENTS: readonly [RegExp, string][] = [
  [/자폐증형\s*혹은\s*FC\s*?결핍형/g, 'FC 결핍형'],
  [/자폐증형\s*\/\s*\(FC결핍형\)/g, 'FC 결핍형 / (FC결핍형)'],
  [/자폐자형\s*\(FC결핍형\)/g, 'FC 결핍형'],
  [/자폐증형,\s*신경증형,\s*우울증\s*혹은\s*FC결핍형/g, 'FC 결핍형'],
  [/자폐증형/g, 'FC 결핍형'],
  [/자폐자형/g, 'FC 결핍형'],
  [/자폐적인/g, '폐쇄적인'],
  [/자폐증\s*환자/g, 'FC가 극단적으로 낮은 경우'],
];

/**
 * AC(순응 아이) 설명 — 타인·관계 맞춤 맥락의 「맞추려…」에 「눈치보거나」를 붙인다.
 * 예외: 양보 협상(문항 16), 타당도·절차 맞춤, N형 우유부단 등 비-AC 표현.
 */
export function applyAcComplianceWording(text: string): string {
  if (!text) return text;

  const protectedSpans: string[] = [];
  let out = text;

  const shield = (re: RegExp) => {
    out = out.replace(re, (match) => {
      const token = `\uE000${protectedSpans.length}\uE001`;
      protectedSpans.push(match);
      return token;
    });
  };

  shield(/양보해\s*맞추려(?:는|고| 한다)?/g);
  shield(/무리하게\s*맞추려/g);
  shield(/절차와\s*기준을[^.\n]{0,24}맞추/g);
  shield(/다\s*맞추려다/g);
  shield(/맞추려면/g);

  out = out.replace(/(?<!눈치보거나 )맞추려는/g, '눈치보거나 맞추려는');
  out = out.replace(/(?<!눈치보거나 )맞추려고/g, '눈치보거나 맞추려고');
  out = out.replace(/(?<!눈치보거나 )맞추려(?=[ \.,])/g, '눈치보거나 맞추려');

  for (let i = 0; i < protectedSpans.length; i++) {
    out = out.replace(`\uE000${i}\uE001`, protectedSpans[i]!);
  }

  return out.replace(/눈치보거나 눈치보거나/g, '눈치보거나');
}

/** 리포트·한줄 요약·44형 이름에 노출 전 적용 */
export function sanitizeEgoOkPatternCopy(text: string): string {
  if (!text) return text;
  let out = text;
  for (const [re, rep] of REPLACEMENTS) {
    out = out.replace(re, rep);
  }
  return applyAcComplianceWording(out);
}