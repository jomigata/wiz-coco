import { formatEgogramPlus243LabelChain, matchBestPattern44 } from '@/lib/egoOkPattern44Match';
import type { LifePositionKind } from '@/lib/egoOkScoring';
import type { EgoOkOkScore, EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';
export type PatternFormOpeningDetailInput = {
  patternCode: string;
  lifePositionKind?: LifePositionKind;
  okgram?: readonly EgoOkOkScore[];
};

function lifePositionShort(kind: LifePositionKind): string {
  switch (kind) {
    case '자타긍정':
      return '인생태도 자타긍정';
    case '자타부정':
      return '인생태도 자타부정';
    case '타인긍정':
      return '인생태도 타인+·자기−';
    case '자기긍정':
      return '인생태도 자기+·타인−';
    default:
      return `인생태도 ${kind}`;
  }
}

function dominantEgoPhrase(egogram: readonly EgoOkScaleScore[]): string {
  const coreIds: EgoScaleId[] = ['CP', 'NP', 'A', 'AC'];
  const rows = egogram.filter((s) => coreIds.includes(s.id));
  if (rows.length === 0) return '';
  const maxRaw = Math.max(...rows.map((s) => s.raw));
  const leaders = rows.filter((s) => s.raw === maxRaw).map((s) => s.id);
  if (leaders.length === 1) return `${leaders[0]} 우세`;
  return `${leaders.join('/')} 동률`;
}

function okgramShort(okgram: readonly EgoOkOkScore[]): string {
  const byId = Object.fromEntries(okgram.map((s) => [s.id, s.raw])) as Partial<
    Record<'U+' | 'U-' | 'I+' | 'I-', number>
  >;
  const uPlus = byId['U+'] ?? 0;
  const uMinus = byId['U-'] ?? 0;
  const iPlus = byId['I+'] ?? 0;
  const iMinus = byId['I-'] ?? 0;
  const uLead = uPlus >= uMinus ? 'U+' : 'U−';
  const iLead = iPlus >= iMinus ? 'I+' : 'I−';
  return `오케이 ${uLead}·${iLead}`;
}

function polarityShort(egogram: readonly EgoOkScaleScore[]): string {
  const hot = egogram
    .filter((s) => s.negativePercent >= 41)
    .sort((a, b) => b.negativePercent - a.negativePercent)
    .map((s) => `${s.id}부정${s.negativePercent}%`);
  if (hot.length > 0) return hot.slice(0, 2).join('·');
  const top = [...egogram].sort((a, b) => b.negativePercent - a.negativePercent)[0];
  if (!top) return '';
  return `부정최고 ${top.id}${top.negativePercent}%`;
}

/** 44형 한줄 뒤 괄호 — 243코드·단계체인·우세자아·오케이·부정% */
export function buildPatternFormOpeningDetailParen(
  egogram: readonly EgoOkScaleScore[],
  input: PatternFormOpeningDetailInput,
): string {
  const code = input.patternCode.trim();
  if (!code) return '';

  const chain = formatEgogramPlus243LabelChain(egogram);
  const parts = [
    code,
    chain,
    dominantEgoPhrase(egogram),
    input.lifePositionKind ? lifePositionShort(input.lifePositionKind) : '',
    input.okgram?.length ? okgramShort(input.okgram) : '',
    polarityShort(egogram),
  ].filter(Boolean);

  return parts.join(' · ');
}

/** 44형 매칭 신뢰 또는 243 뱅크 형태명이 있을 때 괄호 부가 */
export function shouldAppendPatternFormOpeningDetail(
  egogram: readonly EgoOkScaleScore[],
  basicPattern = '',
): boolean {
  if (matchBestPattern44(egogram).confident) return true;
  return Boolean(basicPattern.trim());
}