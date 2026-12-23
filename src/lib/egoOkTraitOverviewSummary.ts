import { EGO_ENERGY_DISPLAY_NAMES } from '@/lib/egogramEnergyStageComments';
import {
  buildEgogramContourSummary,
  egogramContourShortLabel,
} from '@/lib/egoOkEgogramContour';
import { buildEgogramPolarityRows, type EgogramPolarityRow } from '@/lib/egoOkEgogramPolarity';
import { getManualNineStageBlock } from '@/lib/egogramManualNineStage';
import type { Plus243ScaleEntry } from '@/lib/egogram243Plus';
import { plus243StageBand, rawScoreToPlus243Tier } from '@/lib/egogram243Plus';
import { egoPolaritySharePercents } from '@/lib/egoOkScaleTraitNarrative';
import {
  buildMultidimensionalPlainStrengths,
  buildMultidimensionalPlainWeaknesses,
} from '@/lib/egoOkTraitOverviewPlainBlend';
import type { EgoOkReport, EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';

const TRAIT_POLARITY_GAP_PCT = 8;

export type TraitScaleIntegratedNarrative = {
  body: string;
};

/** 검사 수치·긍부·긍정/부정 해석 — 문단별 2~3문장, `\n\n`으로 구분 */
function formatTraitScaleNarrativeBody(paragraphGroups: string[][]): string {
  return paragraphGroups
    .map((sentences) => sentences.map((s) => s.trim()).filter(Boolean).join(' '))
    .filter((paragraph) => paragraph.length > 0)
    .join('\n\n');
}

const TRAIT_COUNSEL_LINE =
  /필요합니다|연습|권합니다|조절|상담|대책|낮춤|키우|목표|점검|과제|확인하고|논의합니다/;

/** 매뉴얼 trait에서 단계 조절·대책 문장만 제거 — 관찰 가능한 특성만 남김 */
export function traitObservationOnly(trait: string): string {
  let t = trait.trim();
  /** 「…므로 6단계…」 대책 절 — 관찰 문장으로 마무리 (단독 「6단계 방향…」 제거 전에 처리) */
  t = t.replace(/쉬우므로\s*6단계.+$/, '쉽습니다');
  t = t.replace(/보이므로\s*6단계.+$/, '보일 수 있습니다');
  t = t.replace(/느껴지므로\s*6단계.+$/, '느껴질 수 있습니다');
  t = t.replace(/않으므로\s*6단계.+$/, '않습니다');
  t = t.replace(/[,，]?\s*6단계 방향으로 강도를 낮춤이 필요합니다\.?\s*$/, '');
  t = t.replace(/[,，]?\s*(?:따라|이므로)\s*6단계.+$/, '');
  t = t.replace(/[,，]?\s*니\s*강도 조절이 필요합니다\.?\s*$/, '');
  t = t.replace(/[,，]?\s*니\s*균형을 봅니다\.?\s*$/, '');
  t = t.replace(/쉬우므로\s*$/, '쉽습니다');
  t = t.replace(/보이므로\s*$/, '보일 수 있습니다');
  t = t.replace(/느껴지므로\s*$/, '느껴질 수 있습니다');
  t = t.replace(/듣지 않으므로\s*$/, '듣지 않습니다');
  t = t.replace(/않으므로\s*$/, '않습니다');
  t = t.replace(/쉬우\s*$/, '쉽습니다');
  t = t.replace(/로 보\s*$/, '로 보일 수 있습니다');
  return t.trim();
}

function pickFirstObservationalLine(lines: string[]): string {
  for (const line of lines) {
    const t = line.trim();
    if (t && !TRAIT_COUNSEL_LINE.test(t)) return t;
  }
  return '';
}

/** 문장 속에 넣기 쉽게 첫 절만 짧게 */
function phraseKernel(line: string): string {
  if (!line) return '';
  let t = (line.trim().split(/[.。]/)[0] ?? line).trim();
  t = t.replace(/\s*할 수 있습니다\.?\s*$/, '');
  t = t.replace(/\s*습니다\.?\s*$/, '');
  if (t.length > 44) {
    const comma = t.search(/[,，]/);
    if (comma > 10) t = t.slice(0, comma);
  }
  return t;
}

function scaleStageAndBand(report: EgoOkReport, id: EgoScaleId) {
  const scale = report.egogram.find((s) => s.id === id)!;
  const stage = rawScoreToPlus243Tier(scale.raw).stage;
  return { stage, band: plus243StageBand(stage) };
}

/** 매뉴얼 주의 문장 중 「다른 자아가 낮으면」 등 **현재 점수에 해당할 때만** 사용 */
export function cautionAppliesToResult(
  line: string,
  ownerScaleId: EgoScaleId,
  report: EgoOkReport,
): boolean {
  const t = line.trim();
  const bandOf = (id: EgoScaleId) => scaleStageAndBand(report, id).band;
  const stageOf = (id: EgoScaleId) => scaleStageAndBand(report, id).stage;

  if (/FC가\s+낮으면/i.test(t)) return bandOf('FC') === 'deficit';
  if (/FC가\s+높으면/i.test(t)) return bandOf('FC') === 'excess';
  if (/AC가\s+낮으면/i.test(t)) return bandOf('AC') === 'deficit';
  if (/CP가\s+높은데\s+NP가\s+낮으면/i.test(t)) {
    return bandOf('CP') !== 'deficit' && bandOf('NP') === 'deficit';
  }
  if (/AC·CP가\s+높으면/i.test(t)) {
    return bandOf('AC') !== 'deficit' && bandOf('CP') !== 'deficit';
  }
  if (/AC가\s+낮으면.*FC가\s+높으면/i.test(t)) {
    return bandOf('AC') === 'deficit' && bandOf('FC') === 'excess';
  }

  const stageRule = /(\d+)단계\s*이상이면/.exec(t);
  if (stageRule) return stageOf(ownerScaleId) >= Number(stageRule[1]);

  if (new RegExp(`^${ownerScaleId}가\\s+낮으면`).test(t)) return bandOf(ownerScaleId) === 'deficit';
  if (new RegExp(`^${ownerScaleId}가\\s+(?:지나치면|과하면)`).test(t)) {
    return bandOf(ownerScaleId) === 'excess';
  }

  if (/(?:CP|NP|A|FC|AC)가\s+(?:낮으면|높으면|높은데|과하면|지나치면)/i.test(t)) {
    return false;
  }

  return true;
}

export function filterApplicableCautions(
  cautionLines: string[],
  ownerScaleId: EgoScaleId,
  report: EgoOkReport,
): string[] {
  return cautionLines.filter((line) => cautionAppliesToResult(line, ownerScaleId, report));
}

function negativeSnippet(
  scaleId: EgoScaleId,
  band: ReturnType<typeof plus243StageBand>,
  cautionLines: string[],
  report?: EgoOkReport,
): string {
  const lines = report ? filterApplicableCautions(cautionLines, scaleId, report) : cautionLines;
  const picked = phraseKernel(pickFirstObservationalLine(lines));
  if (picked) return picked;
  if (band !== 'excess') {
    const excessBlock = getManualNineStageBlock(scaleId, 8);
    const fromTrait = phraseKernel(traitObservationOnly(excessBlock.trait));
    if (fromTrait) return fromTrait.replace(new RegExp(`^${scaleId}가\\s*`), '').replace(/^지나치면\s*/, '');
    const excessCautions = report
      ? filterApplicableCautions(excessBlock.cautions.filter(Boolean), scaleId, report)
      : excessBlock.cautions;
    const fromExcess = phraseKernel(pickFirstObservationalLine(excessCautions));
    if (fromExcess) return fromExcess;
  }
  return '';
}

function positiveSnippet(strengthLines: string[], polarityStrengths: string[]): string {
  return phraseKernel(pickFirstObservationalLine([...strengthLines, ...polarityStrengths]));
}

function firstObservationalSentence(lines: string[]): string {
  const line = pickFirstObservationalLine(lines);
  if (!line) return '';
  return (line.trim().split(/[.。]/)[0] ?? line).trim();
}

/** 평서문 끝을 「…모습」 형태로 바꿔 「이 두드러진다」 등과 이어 붙임 */
function snippetToNominalClause(snippet: string): string {
  let s = snippet.trim().replace(/[.。]+$/, '');
  if (!s) return '';
  const rules: [RegExp, string][] = [
    [/이어질 수 있습니다$/, '이어질 수 있는 면'],
    [/나타날 수 있습니다$/, '나타날 수 있는 면'],
    [/떨어질 수 있습니다$/, '떨어질 수 있는 면'],
    [/될 수 있습니다$/, '될 수 있는 면'],
    [/질 수 있습니다$/, '질 수 있는 면'],
    [/할 수 있습니다$/, '할 수 있는 면'],
    [/기 쉽습니다$/, '기 쉬운 면'],
    [/보입니다$/, '보이는 면'],
    [/줍니다$/, '주는 모습'],
    [/돕니다$/, '돕는 모습'],
    [/합니다$/, '하는 모습'],
    [/습니다$/, '는 모습'],
    [/한다$/, '는 모습'],
  ];
  for (const [re, repl] of rules) {
    if (re.test(s)) return s.replace(re, repl);
  }
  return s;
}

function traitSideObservationLine(
  label: '긍정적으로는' | '부정적으로는',
  observation: string,
): string {
  const t = observation.trim();
  if (!t) return '';
  const first = (t.split(/[.。]/)[0] ?? t).trim();
  const body = first.replace(/^(?:긍정|부정)적으로는\s*/, '');
  const punct = /[.。!?]$/.test(body) ? '' : '.';
  return `${label} ${body}${punct}`;
}

function resolveNegativeObservationSentence(
  scaleId: EgoScaleId,
  band: ReturnType<typeof plus243StageBand>,
  cautionLines: string[],
  report?: EgoOkReport,
): string {
  const lines = report ? filterApplicableCautions(cautionLines, scaleId, report) : cautionLines;
  const fromCaution = firstObservationalSentence(lines);
  if (fromCaution) return fromCaution;
  if (band !== 'excess') {
    const excessBlock = getManualNineStageBlock(scaleId, 8);
    const fromTrait = firstObservationalSentence([traitObservationOnly(excessBlock.trait)]);
    if (fromTrait) return fromTrait;
    const excessCautions = report
      ? filterApplicableCautions(excessBlock.cautions.filter(Boolean), scaleId, report)
      : excessBlock.cautions;
    return firstObservationalSentence(excessCautions);
  }
  return '';
}

/** 자아별 「긍정적으로는」「부정적으로는」 — 부정성 탭 긍정/부정 블록 마지막 줄용 */
export function buildTraitScalePolaritySideLines(
  scale: EgoOkScaleScore,
  trait: string,
  strengthLines: string[],
  cautionLines: string[],
  polarityRow: EgogramPolarityRow,
  report?: EgoOkReport,
): { positiveLine: string; negativeLine: string } {
  const tier = rawScoreToPlus243Tier(scale.raw);
  const band = plus243StageBand(tier.stage);
  if (band === 'deficit') {
    return { positiveLine: '', negativeLine: '' };
  }

  const { posPct, negPct } = egoPolaritySharePercents(scale.positiveRaw, scale.negativeRaw);
  const balanced = Math.abs(posPct - negPct) <= TRAIT_POLARITY_GAP_PCT;

  const core = traitObservationOnly(trait);
  const posSentence = firstObservationalSentence([...strengthLines, ...polarityRow.strengths]);
  const negSentence = resolveNegativeObservationSentence(scale.id, band, cautionLines, report);
  const posClause = snippetToNominalClause(posSentence || phraseKernel(core));

  const posLine = posSentence
    ? traitSideObservationLine('긍정적으로는', posSentence)
    : core
      ? traitSideObservationLine('긍정적으로는', core)
      : '';
  const negLine = negSentence ? traitSideObservationLine('부정적으로는', negSentence) : '';

  if (balanced) {
    return { positiveLine: posLine, negativeLine: negLine };
  }

  if (posPct > negPct) {
    const dominant = posClause
      ? `긍정적으로는 ${posClause}이 두드러질 수 있습니다.`
      : `${scale.id} 특성이 긍정적으로 두드러질 수 있습니다.`;
    return { positiveLine: dominant, negativeLine: negLine };
  }

  const negClause = snippetToNominalClause(
    negSentence || phraseKernel(negativeSnippet(scale.id, band, cautionLines, report)),
  );
  const dominant = negClause
    ? `부정적으로는 ${negClause}이 두드러질 수 있습니다.`
    : `${scale.id} 특성이 부정적으로 두드러질 수 있습니다.`;
  return { positiveLine: posLine, negativeLine: dominant };
}

export function buildTraitScalePolaritySideLinesFromReport(
  scale: EgoOkScaleScore,
  report: EgoOkReport,
): { positiveLine: string; negativeLine: string } {
  const tier = rawScoreToPlus243Tier(scale.raw);
  const block = getManualNineStageBlock(scale.id, tier.stage);
  const polarityRow = buildEgogramPolarityRows(report.egogram).find((r) => r.id === scale.id);
  if (!polarityRow) return { positiveLine: '', negativeLine: '' };
  return buildTraitScalePolaritySideLines(
    scale,
    block.trait,
    block.strengths.filter(Boolean),
    block.cautions.filter(Boolean),
    polarityRow,
    report,
  );
}

/** 검사 수치·단계·긍·부정 % — 2~3문장, 특성 위주·간결 (대책 없음). 긍·부 정관찰 문장은 부정성 탭으로 분리. */
export function buildTraitScaleIntegratedNarrative(
  scale: EgoOkScaleScore,
  trait: string,
  _strengthLines: string[],
  _cautionLines: string[],
  _polarityRow: EgogramPolarityRow,
  _report?: EgoOkReport,
): TraitScaleIntegratedNarrative {
  const tier = rawScoreToPlus243Tier(scale.raw);
  const band = plus243StageBand(tier.stage);
  const name = EGO_ENERGY_DISPLAY_NAMES[scale.id];
  const { posPct, negPct } = egoPolaritySharePercents(scale.positiveRaw, scale.negativeRaw);
  const balanced = Math.abs(posPct - negPct) <= TRAIT_POLARITY_GAP_PCT;

  const head = `이번 검사 ${scale.id}(${name})는 ${tier.stage}단계 ${tier.label}, 합 ${scale.raw}점, 긍정 ${posPct}%·부정 ${negPct}%입니다.`;

  if (band === 'deficit') {
    const brief = traitObservationOnly(trait);
    const lowEnergy = `에너지가 낮아 ${scale.id} 특성은 평소 잘 드러나지 않거나 약합니다.`;
    return {
      body: formatTraitScaleNarrativeBody([
        [head, lowEnergy],
        brief ? [brief] : [],
      ]),
    };
  }

  const energy =
    band === 'excess'
      ? `에너지가 높아 ${scale.id} 특성이 뚜렷하게 나타날 수 있습니다.`
      : `에너지가 중간 수준이라 ${scale.id} 특성이 상황에 맞게 적당한 강도로 나타날 수 있습니다.`;

  if (balanced) {
    return {
      body: formatTraitScaleNarrativeBody([
        [head, energy],
        ['긍정·부정 비율이 비슷합니다.'],
      ]),
    };
  }

  if (posPct > negPct) {
    return {
      body: formatTraitScaleNarrativeBody([
        [head, energy],
        [`긍정 ${posPct}%가 부정 ${negPct}%보다 높습니다.`],
      ]),
    };
  }

  return {
    body: formatTraitScaleNarrativeBody([
      [head, energy],
      [`부정 ${negPct}%가 긍정 ${posPct}%보다 높습니다.`],
    ]),
  };
}

function buildTraitPolaritySynthesis(egogram: EgoOkScaleScore[]): string {
  const rows = buildEgogramPolarityRows(egogram);
  const positiveLean = rows.filter((r) => r.positivePct > r.negativePct + TRAIT_POLARITY_GAP_PCT);
  const negativeLean = rows.filter((r) => r.negativePct > r.positivePct + TRAIT_POLARITY_GAP_PCT);

  const parts: string[] = [];
  if (positiveLean.length) {
    parts.push(
      `긍정 비율이 높은 자아: ${positiveLean.map((r) => r.id).join(' · ')}.`,
    );
  }
  if (negativeLean.length) {
    parts.push(
      `부정 비율이 높은 자아: ${negativeLean.map((r) => r.id).join(' · ')}.`,
    );
  }
  if (!parts.length) {
    parts.push('다섯 자아 모두 긍·부정 비율이 비슷해, 단계(에너지)에 따라 실리는 강도만 달라집니다.');
  }
  return parts.join(' ');
}

function normalizeTraitDescriptor(s: string): string {
  return s
    .replace(/\s*으로 보일 수 있(고|으며).*$/i, '')
    .replace(/\s*로 보이(며|고).*$/i, '')
    .replace(/\s*하기도 합니다\.?$/i, '')
    .replace(/\s*할 수 있습니다\.?$/i, '')
    .replace(/\s*합니다\.?$/i, '')
    .replace(/\s*쉬우므로.*$/i, '')
    .replace(/\s*므로.*$/i, '')
    .trim();
}

/** 매뉴얼 trait 첫 절 — 엄격함·온화함 등 관찰 가능한 특성만 */
function extractTraitDescriptorPhrase(scaleId: EgoScaleId, trait: string): string {
  let t = traitObservationOnly(trait);
  t = t.replace(new RegExp(`^${scaleId}가\\s*`), '');
  t = t.replace(/^권장 구간\([^)]+\)(?:을 넘어 높아지면| 상단~과잉 쪽이면)\s*/, '');
  t = t.replace(/^(?:낮으면|지나치면|중심을 넘으면)\s*/, '');
  const first = (t.split(/[,，]/)[0] ?? t).trim();
  return normalizeTraitDescriptor(first);
}

/**
 * 1차 3블록 → 최종 2블록(장점·단점, 각 2문장) 파이프라인
 *
 * Phase1-1: 이고그램 곡선 + 비판적·양육적 부모 특성 키워드 (자아명 없이 연결)
 * Phase1-2: 성인 자아만 — 「그리고 …」
 * Phase1-3: 자유·순응 아이 — 「마지막으로 …」「그리고 …(주의)」
 *
 * Final 장점: 부모·성인 긍정 키워드 1문장 + 자유·순응 긍정 1문장
 * Final 단점: 부모·성인 주의 키워드 1문장 + 자유·순응 주의 1문장
 */
export const TRAIT_OVERVIEW_FINAL_BLOCK_LABELS = ['장점', '단점'] as const;

export type TraitOverviewPhase1Blocks = {
  parentAndContour: string;
  adult: string;
  children: string;
};

export type TraitOverviewHeadBlocks = {
  strengths: string;
  weaknesses: string;
  phase1: TraitOverviewPhase1Blocks;
};

type ScaleTraitPack = {
  scaleId: EgoScaleId;
  band: ReturnType<typeof plus243StageBand>;
  balanced: boolean;
  posLean: boolean;
  negLean: boolean;
  baseKeywords: string[];
  posKeywords: string[];
  negKeywords: string[];
  traitRaw: string;
};

function cleanTraitKeywordFragment(fragment: string): string {
  let t = fragment.trim();
  t = t.replace(/^자기·타인에게\s*/, '자기·타인에 ');
  t = t.replace(/한 주장을 강요.*/, '');
  t = t.replace(/(이며|되어)\s*.*/, '');
  t = t.replace(/\s*합니다\.?$/, '');
  t = normalizeTraitDescriptor(t);
  if (t.length > 22) {
    t = phraseKernel(t);
  }
  return t.trim();
}

function joinTraitKeywordsNatural(keywords: string[]): string {
  const k = keywords.map((w) => w.trim()).filter(Boolean);
  if (!k.length) return '';
  if (k.length === 1) return k[0]!;
  if (k.length === 2) {
    const [a, b] = k;
    if (a!.endsWith('적') && b!.endsWith('적')) return `${a}·${b}`;
    return `${a}·${b}`;
  }
  return k.join('·');
}

function dedupeKeywords(words: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const w of words) {
    const key = w.replace(/\s/g, '');
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(w);
  }
  return out;
}

function keywordsFromTraitText(scaleId: EgoScaleId, trait: string): string[] {
  const base = extractTraitDescriptorPhrase(scaleId, trait);
  const seeds: string[] = [];
  if (base.includes('·')) {
    for (const part of base.split('·')) {
      const k = cleanTraitKeywordFragment(part);
      if (k) seeds.push(k);
    }
  } else {
    const head = (base.split(/하고|하며/)[0] ?? base).trim();
    if (head) seeds.push(cleanTraitKeywordFragment(head));
  }
  return dedupeKeywords(seeds).slice(0, 4);
}

function keywordsFromPolarityLines(
  scaleId: EgoScaleId,
  band: ReturnType<typeof plus243StageBand>,
  strengthLines: string[],
  cautionLines: string[],
  polarityRow: EgogramPolarityRow,
  side: 'pos' | 'neg',
  report?: EgoOkReport,
): string[] {
  const sn =
    side === 'pos'
      ? phraseKernel(positiveSnippet(strengthLines, polarityRow.strengths))
      : phraseKernel(negativeSnippet(scaleId, band, cautionLines, report));
  if (!sn) return [];
  const seeds: string[] = [];
  if (sn.includes('·')) {
    for (const part of sn.split('·')) {
      const k = cleanTraitKeywordFragment(part);
      if (k) seeds.push(k);
    }
  } else {
    seeds.push(cleanTraitKeywordFragment(sn));
  }
  return dedupeKeywords(seeds).slice(0, 4);
}

function buildScaleTraitPack(
  report: EgoOkReport,
  scaleBlocks: IntegratedTraitSection['scaleBlocks'],
  polarityById: Record<EgoScaleId, EgogramPolarityRow>,
  scaleId: EgoScaleId,
): ScaleTraitPack {
  const b = scaleBlocks.find((x) => x.id === scaleId)!;
  const scale = report.egogram.find((s) => s.id === scaleId)!;
  const block = getManualNineStageBlock(scaleId, rawScoreToPlus243Tier(scale.raw).stage);
  const band = plus243StageBand(b.plusEntry.tier.stage);
  const { posPct, negPct } = egoPolaritySharePercents(scale.positiveRaw, scale.negativeRaw);
  const balanced = Math.abs(posPct - negPct) <= TRAIT_POLARITY_GAP_PCT;
  const strengthLines = block.strengths.filter(Boolean);
  const cautionLines = block.cautions.filter(Boolean);

  return {
    scaleId,
    band,
    balanced,
    posLean: !balanced && posPct > negPct,
    negLean: !balanced && negPct > posPct,
    baseKeywords: keywordsFromTraitText(scaleId, block.trait),
    posKeywords: keywordsFromPolarityLines(
      scaleId,
      band,
      strengthLines,
      cautionLines,
      polarityById[scaleId],
      'pos',
    ),
    negKeywords: keywordsFromPolarityLines(
      scaleId,
      band,
      strengthLines,
      cautionLines,
      polarityById[scaleId],
      'neg',
      report,
    ),
    traitRaw: block.trait,
  };
}

function subjectParticleKo(phrase: string): '이' | '가' {
  const hangul = phrase.replace(/[^가-힣]/g, '');
  if (!hangul.length) return '이';
  const jong = (hangul.charCodeAt(hangul.length - 1) - 0xac00) % 28;
  return jong === 0 ? '가' : '이';
}

function traitListToAdjectiveTail(keywords: string[]): string {
  return joinTraitKeywordsNatural(dedupeKeywords(keywords));
}

function cpParentClause(cp: ScaleTraitPack): string {
  const trait = extractTraitDescriptorPhrase('CP', cp.traitRaw);
  if (/엄격|비판/.test(trait)) {
    return '자기·타인에 엄격하고';
  }
  const label = traitListToAdjectiveTail(cp.baseKeywords);
  return label ? `${label}하고` : '';
}

function npParentTail(np: ScaleTraitPack): string {
  const words = dedupeKeywords([
    ...np.baseKeywords,
    ...(np.negLean ? np.negKeywords : []),
    ...(np.posLean ? np.posKeywords : []),
    ...(np.balanced ? [...np.posKeywords, ...np.negKeywords] : []),
  ]).slice(0, 4);
  const label = traitListToAdjectiveTail(words);
  if (!label) return '';
  return `${label}${subjectParticleKo(label)} 강하게 나타날 수 있습니다`;
}

function buildPhase1ParentAndContour(
  contour: string,
  cp: ScaleTraitPack,
  np: ScaleTraitPack,
): string {
  const contourLine =
    contour && contour !== '복합형'
      ? `이고그램의 곡선은 ${contour}에 가깝습니다.`
      : '이고그램의 곡선은 이번 점수 분포를 반영합니다.';
  const cpClause = cpParentClause(cp);
  const npTail = npParentTail(np);
  if (cpClause && npTail) {
    return `${contourLine} ${cpClause}, ${npTail}.`;
  }
  if (cpClause) {
    return `${contourLine} ${cpClause.replace(/하고$/, '한')} 면이 나타날 수 있습니다.`;
  }
  if (npTail) {
    return `${contourLine} ${npTail}.`;
  }
  return contourLine;
}

function adultManifestPhrase(pack: ScaleTraitPack): string {
  const chunks: string[] = [];
  const negTrait = extractTraitDescriptorPhrase('A', pack.traitRaw);
  if (/무감정|기계|차갑/.test(negTrait) || pack.negLean || pack.balanced) {
    const neg = dedupeKeywords([
      ...pack.baseKeywords.filter((w) => /무감정|기계|냉정|차갑/.test(w)),
      ...pack.negKeywords,
    ]);
    if (neg.length) {
      chunks.push(`${traitListToAdjectiveTail(neg)}적으로 보여서 상대가 차갑게 느끼`);
    } else if (/무감정|기계/.test(negTrait)) {
      chunks.push('무감정·기계적으로 보여서 상대가 차갑게 느끼');
    }
  }
  const pos = dedupeKeywords([...pack.posKeywords]);
  if (pos.length) {
    chunks.push(traitListToAdjectiveTail(pos));
  } else if (/논리|효율|합리|계획|이성/.test(extractTraitDescriptorPhrase('A', pack.traitRaw))) {
    chunks.push('업무·의사결정에서 논리와 효율을 중시');
  }
  if (!chunks.length) {
    const base = traitListToAdjectiveTail(pack.baseKeywords);
    if (base) chunks.push(base);
  }
  if (chunks.length === 1) {
    const only = chunks[0]!;
    if (only.endsWith('느끼') || only.includes('중시')) return only.endsWith('한') ? only : `${only}한`;
    return only.endsWith('한') ? only : `${only}한`;
  }
  const [first, second] = chunks;
  const head = first!.endsWith('느끼') ? first! : `${first}한`;
  const tail = second!.includes('중시')
    ? second!.endsWith('한')
      ? second!
      : `${second}한`
    : second!.endsWith('한')
      ? second!
      : `${second}한`;
  return `${head}거나 ${tail}`;
}

function buildPhase1Adult(pack: ScaleTraitPack): string {
  if (pack.band === 'deficit') {
    return '그리고 성인 자아의 판단·계획 특성은 이번에는 약하게 잡혀 덜 드러날 수 있습니다.';
  }
  const phrase = adultManifestPhrase(pack);
  if (!phrase) {
    return '그리고 성인 자아에서는 상황에 맞게 판단하는 면이 무난하게 나타날 수 있습니다.';
  }
  return `그리고 ${phrase} 면이 비교적 또렷하게 드러납니다.`;
}

function ensureJeongTraits(keywords: string[]): string[] {
  return keywords
    .filter((w) => w.length <= 10 && !/[가이]?\s*강하고|하며|합니다/.test(w))
    .map((w) => {
      if (w.endsWith('적')) return w;
      if (/^(창조|자발|적극|순응|타협|협조)$/.test(w)) return `${w}적`;
      return w;
    });
}

function normalizeCooperationKeywords(words: string[]): string[] {
  const canon = ['순응', '타협', '협조'] as const;
  const found = new Set<string>();
  for (const w of words) {
    for (const c of canon) {
      if (w.includes(c)) found.add(c);
    }
  }
  return canon.filter((c) => found.has(c));
}

function buildPhase1Children(fc: ScaleTraitPack, ac: ScaleTraitPack): string {
  const fcPos = traitListToAdjectiveTail(
    ensureJeongTraits(
      dedupeKeywords([
        ...fc.baseKeywords,
        ...(fc.posLean || fc.balanced ? fc.posKeywords : []),
      ]),
    ),
  );
  const acPos = traitListToAdjectiveTail(
    ensureJeongTraits(
      dedupeKeywords([
        ...ac.baseKeywords,
        ...(ac.posLean || ac.balanced ? ac.posKeywords : []),
      ]),
    ),
  );

  const s1 =
    fcPos && acPos
      ? `마지막으로 ${fcPos} 특성과 ${acPos} 특성이 비교적 또렷하게 드러납니다.`
      : fcPos
        ? `마지막으로 ${fcPos} 특성이 비교적 또렷하게 드러납니다.`
        : acPos
          ? `마지막으로 ${acPos} 특성이 비교적 또렷하게 드러납니다.`
          : '';

  const fcNeg = traitListToAdjectiveTail(
    dedupeKeywords([
      ...fc.negKeywords,
      ...(fc.negLean || fc.balanced ? keywordsFromTraitText('FC', fc.traitRaw).filter((w) =>
        /충동|자기중심|무책임|제멋/.test(w),
      ) : []),
    ]),
  );
  const s2 = fcNeg ? `그리고 ${fcNeg}로 보이기도 하며, 함께 나타날 수 있습니다.` : '';

  return [s1, s2].filter(Boolean).join(' ');
}

const STRENGTH_EXCLUDE_WORD =
  /무감정|기계|차갑|냉정|비판|엄격|과보호|과잉|충동|자기중심|무책임|제멋|방임|억압/;

/** 장점 문장용 — 부정·주의 단어와 긴 원문 조각 제거 */
function filterForStrengthKeywords(words: string[]): string[] {
  return dedupeKeywords(words).filter((w) => {
    if (!w.trim()) return false;
    if (STRENGTH_EXCLUDE_WORD.test(w)) return false;
    if (w.length > 16 && /(습니다|합니다|느껴|보여)/.test(w)) return false;
    return true;
  });
}

function pickPositiveKeywords(...packs: ScaleTraitPack[]): string[] {
  const out: string[] = [];
  for (const p of packs) {
    if (p.band === 'deficit') continue;
    out.push(...filterForStrengthKeywords(p.posKeywords));
    if (p.balanced || p.posLean) {
      out.push(...filterForStrengthKeywords(p.baseKeywords));
    }
  }
  return dedupeKeywords(out).slice(0, 6);
}

/** 강점 원문 한 줄 → 「…하려는」 절 (장점 전용) */
function toStrengthModifyingClause(sentence: string, scaleId?: EgoScaleId): string {
  let t = sentence.trim();
  if (!t || STRENGTH_EXCLUDE_WORD.test(t)) return '';
  if (scaleId) {
    t = t.replace(new RegExp(`^${scaleId}가\\s*`), '');
  }
  t = (t.split(/[.。]/)[0] ?? t).trim();
  t = t.replace(/\s*할 수 있습니다\.?$/, '');
  t = t.replace(/\s*합니다\.?$/, '');
  t = t.replace(/\s*줍니다\.?$/, '주려 함');
  t = t.replace(/\s*돕니다\.?$/, '돕려 함');
  if (/주려 함$/.test(t)) return t.replace(/주려 함$/, '주려 하는');
  if (/(하려는|하는|하려 함)$/.test(t)) return t.replace(/하려 함$/, '하려는');
  const kernel = phraseKernel(t);
  if (!kernel || STRENGTH_EXCLUDE_WORD.test(kernel)) return '';
  if (kernel.length > 36) return `${kernel.slice(0, 34)}…하려는`;
  return `${kernel}하려는`;
}

function adultStrengthClause(
  pack: ScaleTraitPack,
  strengthLines: string[],
  polarityRow: EgogramPolarityRow,
): string {
  const fromLine = toStrengthModifyingClause(
    firstObservationalSentence([...strengthLines, ...polarityRow.strengths]),
    'A',
  );
  if (fromLine) return fromLine;

  if (/논리|효율|합리|계획|이성|결단/.test(extractTraitDescriptorPhrase('A', pack.traitRaw))) {
    return '업무와 의사결정에서 논리와 효율을 중시하려는';
  }

  const pos = filterForStrengthKeywords([...pack.posKeywords]);
  if (pos.length) {
    return `${traitListToAdjectiveTail(pos)}하게 판단하려는`;
  }
  return '';
}

function freeChildStrengthClause(
  pack: ScaleTraitPack,
  strengthLines: string[],
  polarityRow: EgogramPolarityRow,
): string {
  const fromLine = toStrengthModifyingClause(
    firstObservationalSentence([...strengthLines, ...polarityRow.strengths]),
    'FC',
  );
  if (fromLine) return fromLine;

  const words = filterForStrengthKeywords([
    ...pack.posKeywords,
    ...(pack.posLean || pack.balanced ? pack.baseKeywords : []),
  ]).filter((w) => /자발|적극|창조|개방|즐|표현/.test(w));
  if (words.length) {
    return `${traitListToAdjectiveTail(ensureJeongTraits(words))}하게 표현하려는`;
  }
  return '';
}

function adaptChildStrengthClause(pack: ScaleTraitPack): string {
  const hits = normalizeCooperationKeywords(
    filterForStrengthKeywords([...pack.posKeywords, ...pack.baseKeywords]),
  );
  if (hits.length >= 3) {
    return '순응·타협·협조로 주변과 잘 맞추';
  }
  if (hits.length === 2) {
    return `${hits.join('·')}하며 주변과 맞추`;
  }
  if (hits.length === 1) {
    return `${hits[0]}하며 관계를 맞추`;
  }
  return '';
}

function stripStrengthTail(clause: string): string {
  return clause
    .replace(/\s*하려는$/, '')
    .replace(/\s*하려 하는$/, '')
    .replace(/\s*맞추려는$/, '')
    .replace(/\s*하며 관계를 맞추려(?:는)?$/, '')
    .replace(/\s*하는$/, '')
    .trim();
}

/** 표현·관계 절 끝맺음 — 「맞추려는하려」 같은 중복 방지 */
function polishExpressStem(stem: string): string {
  const s = stem.trim();
  if (!s) return '';
  if (/하는$/.test(s)) return s;
  if (/맞추$/.test(s)) return `눈치보거나 ${s}려 하는`;
  if (/하려는$/.test(s)) return s.replace(/하려는$/, '하려 하는');
  if (/주려 함$/.test(s)) return s.replace(/주려 함$/, '주려 하는');
  return `${s}하려 하는`;
}

function composeStrengthSecondSentence(
  adult: string,
  freeChild: string,
  adaptChild: string,
): string {
  const adultStem = stripStrengthTail(adult);

  let expressStem = '';
  if (freeChild && adaptChild) {
    const fc = stripStrengthTail(freeChild);
    expressStem = fc ? `${fc}하며, ${adaptChild}` : adaptChild;
  } else if (freeChild) {
    expressStem = stripStrengthTail(freeChild);
  } else if (adaptChild) {
    expressStem = adaptChild;
  }

  const expressPolished = polishExpressStem(expressStem);

  if (adultStem && expressPolished) {
    return `또 ${adultStem}하려는 면과, ${expressPolished} 면이 함께 드러납니다.`;
  }
  if (adultStem) {
    return `또 ${adultStem}하려는 면이 비교적 또렷하게 드러납니다.`;
  }
  if (expressPolished) {
    return `또 ${expressPolished} 면이 비교적 또렷하게 드러납니다.`;
  }
  return '';
}

function pickNegativeKeywords(...packs: ScaleTraitPack[]): string[] {
  const out: string[] = [];
  for (const p of packs) {
    if (p.band === 'deficit') continue;
    out.push(...p.negKeywords);
    if (p.negLean) out.push(...p.baseKeywords);
    if (p.balanced) out.push(...p.negKeywords);
  }
  return dedupeKeywords(out).slice(0, 6);
}

function buildFinalStrengths(
  contour: string,
  cp: ScaleTraitPack,
  np: ScaleTraitPack,
  a: ScaleTraitPack,
  fc: ScaleTraitPack,
  ac: ScaleTraitPack,
  polarityById: Record<EgoScaleId, EgogramPolarityRow>,
  report: EgoOkReport,
): string {
  const contourBit =
    contour && contour !== '복합형'
      ? `이고그램의 곡선은 ${contour}에 가깝습니다.`
      : '이고그램의 곡선은 이번 결과를 잘 보여 줍니다.';

  const cpBit = cpParentClause(cp).replace(/하고$/, '');
  const npWarm = traitListToAdjectiveTail(
    dedupeKeywords([
      ...np.baseKeywords.filter((w) => /모성|온화|돕|동정/.test(w)),
      ...pickPositiveKeywords(np),
    ]),
  );

  const parentPhrase =
    cpBit && npWarm
      ? `${cpBit}고, ${npWarm}하게 돌보는`
      : cpBit
        ? `${cpBit}고 규칙과 약속을 지키는`
        : npWarm
          ? `${npWarm}하게 돌보는`
          : `${traitListToAdjectiveTail(pickPositiveKeywords(cp, np))}한`;

  const sentence1 = `${contourBit} ${parentPhrase} 면이 살아 있습니다.`;

  const aScale = report.egogram.find((s) => s.id === 'A')!;
  const fcScale = report.egogram.find((s) => s.id === 'FC')!;
  const aBlock = getManualNineStageBlock('A', rawScoreToPlus243Tier(aScale.raw).stage);
  const fcBlock = getManualNineStageBlock('FC', rawScoreToPlus243Tier(fcScale.raw).stage);

  const adultClause = adultStrengthClause(
    a,
    aBlock.strengths.filter(Boolean),
    polarityById.A,
  );
  const fcClause = freeChildStrengthClause(
    fc,
    fcBlock.strengths.filter(Boolean),
    polarityById.FC,
  );
  const acClause = adaptChildStrengthClause(ac);
  const sentence2 = composeStrengthSecondSentence(adultClause, fcClause, acClause);

  return [sentence1, sentence2].filter(Boolean).join(' ');
}

function declarativeWeaknessFromCaution(line: string): string {
  let t = line.trim();
  if (/낮으면|높은데|높으면|지나치면/.test(t)) return '';
  t = t.replace(/^\d+단계\s*이상이면\s*/, '');
  t = t.replace(/.*빠지면\s*/, '');
  t = (t.split(/[.。]/)[0] ?? t).trim();
  t = normalizeTraitDescriptor(t);
  if (!t || /(?:CP|NP|A|FC|AC)가/.test(t)) return '';
  return cleanTraitKeywordFragment(t);
}

function weaknessTraitDescriptors(
  pack: ScaleTraitPack,
  report: EgoOkReport,
  cautionLines: string[],
): string[] {
  if (pack.band === 'deficit') return [];

  const words: string[] = [];

  if (pack.band === 'excess' && (pack.negLean || pack.balanced)) {
    words.push(...keywordsFromTraitText(pack.scaleId, pack.traitRaw));
  }

  for (const line of filterApplicableCautions(cautionLines, pack.scaleId, report)) {
    const d = declarativeWeaknessFromCaution(line);
    if (d) words.push(d);
  }

  if (pack.negLean) {
    words.push(...pack.negKeywords.filter((w) => !/낮으면|높으면|회사인간/.test(w)));
  }

  return dedupeKeywords(
    words.filter((w) => w.length > 0 && !/^(?:CP|NP|A|FC|AC)/.test(w) && !/낮으면/.test(w)),
  ).slice(0, 4);
}

function manualCautions(report: EgoOkReport, scaleId: EgoScaleId): string[] {
  const scale = report.egogram.find((s) => s.id === scaleId)!;
  return getManualNineStageBlock(scaleId, rawScoreToPlus243Tier(scale.raw).stage).cautions.filter(
    Boolean,
  );
}

function buildFinalWeaknesses(
  cp: ScaleTraitPack,
  np: ScaleTraitPack,
  a: ScaleTraitPack,
  fc: ScaleTraitPack,
  ac: ScaleTraitPack,
  report: EgoOkReport,
): string {
  const parentKw = dedupeKeywords([
    ...weaknessTraitDescriptors(cp, report, manualCautions(report, 'CP')),
    ...weaknessTraitDescriptors(np, report, manualCautions(report, 'NP')),
  ]);
  const adultKw = weaknessTraitDescriptors(a, report, manualCautions(report, 'A'));
  const childKw = dedupeKeywords([
    ...weaknessTraitDescriptors(fc, report, manualCautions(report, 'FC')),
    ...weaknessTraitDescriptors(ac, report, manualCautions(report, 'AC')),
  ]);

  const parentLabel = traitListToAdjectiveTail(parentKw);
  const adultLabel = traitListToAdjectiveTail(adultKw);

  let sentence1 = '';
  if (parentLabel && adultLabel) {
    sentence1 = `이번 검사에서는 ${parentLabel}한 경향과 ${adultLabel}한 면이 함께 나타날 수 있습니다.`;
  } else if (adultLabel) {
    sentence1 = `이번 검사에서는 ${adultLabel}한 면이 나타날 수 있습니다.`;
  } else if (parentLabel) {
    sentence1 = `이번 검사에서는 ${parentLabel}한 경향이 나타날 수 있습니다.`;
  }

  const childLabel = traitListToAdjectiveTail(childKw);
  const sentence2 = childLabel ? `또 ${childLabel}한 모습으로도 보일 수 있습니다.` : '';

  return [sentence1, sentence2].filter(Boolean).join(' ');
}

function buildAllScaleTraitPacks(
  report: EgoOkReport,
  scaleBlocks: IntegratedTraitSection['scaleBlocks'],
  polarityById: Record<EgoScaleId, EgogramPolarityRow>,
) {
  return {
    CP: buildScaleTraitPack(report, scaleBlocks, polarityById, 'CP'),
    NP: buildScaleTraitPack(report, scaleBlocks, polarityById, 'NP'),
    A: buildScaleTraitPack(report, scaleBlocks, polarityById, 'A'),
    FC: buildScaleTraitPack(report, scaleBlocks, polarityById, 'FC'),
    AC: buildScaleTraitPack(report, scaleBlocks, polarityById, 'AC'),
  };
}

export function buildTraitOverviewPhase1Blocks(
  report: EgoOkReport,
  scaleBlocks: IntegratedTraitSection['scaleBlocks'],
): TraitOverviewPhase1Blocks {
  const polarityById = Object.fromEntries(
    buildEgogramPolarityRows(report.egogram).map((r) => [r.id, r]),
  ) as Record<EgoScaleId, EgogramPolarityRow>;
  const packs = buildAllScaleTraitPacks(report, scaleBlocks, polarityById);
  const contour = egogramContourShortLabel(report.egogram);

  return {
    parentAndContour: buildPhase1ParentAndContour(contour, packs.CP, packs.NP),
    adult: buildPhase1Adult(packs.A),
    children: buildPhase1Children(packs.FC, packs.AC),
  };
}

/** 희노애락 일러스트 태그용 — 장점·단점 plain 문단 (전체 결과 반영) */
export function buildTraitOverviewPlainStrengthsWeaknesses(report: EgoOkReport): {
  strengths: string;
  weaknesses: string;
} {
  const blocks = buildIntegratedTraitSections(report).overviewBlocks;
  return { strengths: blocks.strengths, weaknesses: blocks.weaknesses };
}

export function buildTraitOverviewHeadBlocks(
  report: EgoOkReport,
  scaleBlocks: IntegratedTraitSection['scaleBlocks'],
): TraitOverviewHeadBlocks {
  const polarityById = Object.fromEntries(
    buildEgogramPolarityRows(report.egogram).map((r) => [r.id, r]),
  ) as Record<EgoScaleId, EgogramPolarityRow>;
  const packs = buildAllScaleTraitPacks(report, scaleBlocks, polarityById);
  const contour = egogramContourShortLabel(report.egogram);
  const phase1 = buildTraitOverviewPhase1Blocks(report, scaleBlocks);

  return {
    strengths: buildMultidimensionalPlainStrengths(report, packs, polarityById),
    weaknesses: buildMultidimensionalPlainWeaknesses(report, packs, polarityById),
    phase1,
  };
}

/** 최종 2블록 텍스트 (레거시·export) */
export function buildTraitOverviewHeadSummary(
  report: EgoOkReport,
  _peakEgograms: EgoOkScaleScore[],
  _lowEgograms: EgoOkScaleScore[],
  scaleBlocks: IntegratedTraitSection['scaleBlocks'],
): string {
  const blocks = buildTraitOverviewHeadBlocks(report, scaleBlocks);
  return [blocks.strengths, blocks.weaknesses].filter(Boolean).join('\n\n');
}

export function formatEnergyLineWith243Plus(
  peakEgograms: EgoOkScaleScore[],
  lowEgograms: EgoOkScaleScore[],
): string {
  return `가장 높은 쪽 ${peakEgograms.map((s) => `${s.id} ${EGO_ENERGY_DISPLAY_NAMES[s.id]}`).join(' · ')}, 상대적으로 낮은 쪽 ${lowEgograms.map((s) => `${s.id} ${EGO_ENERGY_DISPLAY_NAMES[s.id]}`).join(' · ')}`;
}

export type IntegratedTraitSection = {
  contour: string;
  scaleBlocks: {
    id: string;
    title: string;
    trait: string;
    strength: string;
    caution: string;
    narrative: TraitScaleIntegratedNarrative;
    raw: number;
    plusEntry: Plus243ScaleEntry;
  }[];
  dynamics: string[];
  composite: string;
  overviewSummary: string;
  overviewBlocks: TraitOverviewHeadBlocks;
};

export function buildIntegratedTraitSections(
  report: EgoOkReport,
  peakEgograms: EgoOkScaleScore[] = [],
  lowEgograms: EgoOkScaleScore[] = [],
): IntegratedTraitSection {
  const polarityById = Object.fromEntries(
    buildEgogramPolarityRows(report.egogram).map((r) => [r.id, r]),
  ) as Record<EgoScaleId, EgogramPolarityRow>;

  const scaleBlocks = report.egogram.map((s) => {
    const tier = rawScoreToPlus243Tier(s.raw);
    const block = getManualNineStageBlock(s.id, tier.stage);
    const name = EGO_ENERGY_DISPLAY_NAMES[s.id];
    const strengthLines = block.strengths.filter(Boolean);
    const cautionLines = block.cautions.filter(Boolean);
    const polarityRow = polarityById[s.id];
    return {
      id: s.id,
      title: `${s.id} · ${name}`,
      trait: block.trait,
      strength: strengthLines.slice(0, 2).join(' '),
      caution: cautionLines.slice(0, 2).join(' '),
      narrative: buildTraitScaleIntegratedNarrative(
        s,
        block.trait,
        strengthLines,
        cautionLines,
        polarityRow,
        report,
      ),
      raw: s.raw,
      plusEntry: report.pattern243Plus.byScale[s.id],
    };
  });

  const composite = [
    buildEgogramContourSummary(report.egogram),
    `오케이그램 인생태도 「${report.lifePosition.kind}」 — ${report.lifePosition.summary}`,
    buildTraitPolaritySynthesis(report.egogram),
    '에너지는 한곳에 과몰입되거나 잠시 쉬는 상태일 수 있으며, 이는 고치려는 결함이라기보다 재배치·조율의 대상으로 이해하는 것이 도움이 됩니다.',
  ].join(' ');

  const peak =
    peakEgograms.length > 0
      ? peakEgograms
      : (() => {
          const max = Math.max(...report.egogram.map((s) => s.raw));
          return report.egogram.filter((s) => s.raw === max);
        })();
  const low =
    lowEgograms.length > 0
      ? lowEgograms
      : (() => {
          const min = Math.min(...report.egogram.map((s) => s.raw));
          return report.egogram.filter((s) => s.raw === min);
        })();

  return {
    contour: buildEgogramContourSummary(report.egogram),
    scaleBlocks,
    dynamics: [],
    composite,
    overviewBlocks: buildTraitOverviewHeadBlocks(report, scaleBlocks),
    overviewSummary: buildTraitOverviewHeadSummary(report, peak, low, scaleBlocks),
  };
}

/** @deprecated 텍스트-only — UI는 buildIntegratedTraitSections 사용 */
export function buildIntegratedEgogramTraitSummary(report: EgoOkReport): string {
  const sec = buildIntegratedTraitSections(report);
  const scales = sec.scaleBlocks
    .map((b) => `${b.title}: ${b.narrative.body}`)
    .join('\n');
  return [sec.contour, scales, sec.composite, ...sec.dynamics].join('\n\n');
}
