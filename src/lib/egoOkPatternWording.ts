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

/** 리포트·한줄 요약·44형 이름에 노출 전 적용 */
export function sanitizeEgoOkPatternCopy(text: string): string {
  if (!text) return text;
  let out = text;
  for (const [re, rep] of REPLACEMENTS) {
    out = out.replace(re, rep);
  }
  return out;
}