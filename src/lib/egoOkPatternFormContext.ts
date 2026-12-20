import { EGO_SCALE_PATTERN_ORDER } from '@/lib/egogram243Plus';
import { buildNineStageScaleProfile } from '@/lib/egoOkPattern44Match';
import type { CounselScaleRow } from '@/lib/egoOkPlus243CounselBrief';
import {
  buildPatternFormTypeOpening,
  buildPatternStyleTraits,
} from '@/lib/egoOkPatternStyleLead';
import type { EgoOkScaleScore, EgoScaleId, LifePositionKind } from '@/lib/egoOkScoring';

const FORM_LEAD_SCALE_IDS: EgoScaleId[] = ['CP', 'NP', 'A', 'AC'];

const LIFE_KIND_SHORT: Record<LifePositionKind, string> = {
  자타긍정: '인생태도 나+·타+',
  자타부정: '인생태도 나−·타−',
  타인긍정: '인생태도 타+·나−',
  자기긍정: '인생태도 나+·타−',
};

function plus243StageSnippet(egogram: readonly EgoOkScaleScore[]): string {
  const profile = buildNineStageScaleProfile(egogram);
  return EGO_SCALE_PATTERN_ORDER.map((id) => `${id} ${profile.labels[id]}`).join(' · ');
}

function leadScalesPhrase(scales: CounselScaleRow[]): string {
  const rows = scales.filter((row) => FORM_LEAD_SCALE_IDS.includes(row.id));
  if (!rows.length) return '';
  const maxStage = Math.max(...rows.map((row) => row.stage));
  const leaders = rows.filter((row) => row.stage === maxStage).map((row) => row.id);
  const minStage = Math.min(...scales.map((row) => row.stage));
  const fc = scales.find((row) => row.id === 'FC');
  const lowFc =
    fc && fc.stage === minStage && minStage < maxStage ? `낮음 FC ${fc.stage}단계` : '';
  const lead = `앞섬 ${leaders.join('·')}`;
  return lowFc ? `${lead} · ${lowFc}` : lead;
}

function traitWordsPhrase(
  egogram: readonly EgoOkScaleScore[],
  scales: CounselScaleRow[],
  basicPattern: string,
): string {
  const words = buildPatternStyleTraits(egogram, scales, basicPattern)
    .slice(0, 3)
    .map((hit) => hit.word);
  return words.length ? `뉘앙스 ${words.join('·')}` : '';
}

function okAndNegativityPhrase(
  egogram: readonly EgoOkScaleScore[],
  lifeKind: LifePositionKind,
): string {
  const life = LIFE_KIND_SHORT[lifeKind] ?? '';
  const neg = egogram
    .filter((row) => row.negativePercent >= 41)
    .map((row) => `${row.id} 부정${row.negativePercent}%`);
  const negPart = neg.length ? `부정 주의 ${neg.join(' · ')}` : '부정 전척도 40% 이하';
  return [life, negPart].filter(Boolean).join(' · ');
}

/**
 * 44형 한줄이 잡힐 때만 — 243+·단계·앞섬·오케이·부정·뉘앙스를 2줄 이내로.
 */
export function buildPatternFormContextLines(
  egogram: readonly EgoOkScaleScore[],
  scales: CounselScaleRow[],
  basicPattern: string,
  patternCode: string,
  lifeKind: LifePositionKind,
): string[] {
  if (!buildPatternFormTypeOpening(egogram, basicPattern)) return [];

  const code = patternCode.trim();
  const line1 = `243+ ${code || '—'} · ${plus243StageSnippet(egogram)}`;

  const secondParts = [
    leadScalesPhrase(scales),
    traitWordsPhrase(egogram, scales, basicPattern),
    okAndNegativityPhrase(egogram, lifeKind),
  ].filter(Boolean);

  return secondParts.length ? [line1, secondParts.join(' · ')] : [line1];
}

export function splitPatternSituationByFormLine(
  situation: string,
  formLine: string,
): { head: string; tail: string } {
  const head = formLine.trim();
  if (!head || !situation.startsWith(head)) {
    return { head: situation, tail: '' };
  }
  const tail = situation.slice(head.length).trim();
  return { head, tail };
}