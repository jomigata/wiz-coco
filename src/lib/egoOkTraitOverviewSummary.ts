import { EGO_ENERGY_DISPLAY_NAMES } from '@/lib/egogramEnergyStageComments';
import { buildEgogramContourSummary } from '@/lib/egoOkEgogramContour';
import { buildEgogramPolarityRows, type EgogramPolarityRow } from '@/lib/egoOkEgogramPolarity';
import {
  buildCounselorPairAndAdultGuidance,
  getManualNineStageBlock,
} from '@/lib/egogramManualNineStage';
import type { Plus243ScaleEntry } from '@/lib/egogram243Plus';
import { plus243StageBand, rawScoreToPlus243Tier } from '@/lib/egogram243Plus';
import { egoPolaritySharePercents } from '@/lib/egoOkScaleTraitNarrative';
import type { EgoOkReport, EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';

const TRAIT_POLARITY_GAP_PCT = 8;

export type TraitScaleIntegratedNarrative = {
  body: string;
};

const TRAIT_COUNSEL_LINE =
  /필요합니다|연습|권합니다|조절|상담|대책|낮춤|키우|목표|점검|과제|확인하고|논의합니다/;

/** 매뉴얼 trait에서 단계 조절·대책 문장만 제거 — 관찰 가능한 특성만 남김 */
export function traitObservationOnly(trait: string): string {
  let t = trait.trim();
  t = t.replace(/[,，]?\s*6단계 방향으로 강도를 낮춤이 필요합니다\.?\s*$/, '');
  t = t.replace(/[,，]?\s*(?:따라|이므로|므로)\s*6단계.+$/, '');
  t = t.replace(/[,，]?\s*니\s*강도 조절이 필요합니다\.?\s*$/, '');
  t = t.replace(/[,，]?\s*니\s*균형을 봅니다\.?\s*$/, '');
  t = t.replace(/[,，]?\s*므로\s*$/, '');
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

function negativeSnippet(
  scaleId: EgoScaleId,
  band: ReturnType<typeof plus243StageBand>,
  cautionLines: string[],
): string {
  const picked = phraseKernel(pickFirstObservationalLine(cautionLines));
  if (picked) return picked;
  if (band !== 'excess') {
    const excessBlock = getManualNineStageBlock(scaleId, 8);
    const fromTrait = phraseKernel(traitObservationOnly(excessBlock.trait));
    if (fromTrait) return fromTrait.replace(new RegExp(`^${scaleId}가\\s*`), '').replace(/^지나치면\s*/, '');
    const fromExcess = phraseKernel(pickFirstObservationalLine(excessBlock.cautions));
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
  const s = snippet.trim();
  if (!s) return '';
  const rules: [RegExp, string][] = [
    [/할 수 있습니다$/, '할 수 있는 모습'],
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

/** 검사 수치·단계·긍·부정 % — 2~3문장, 특성 위주·간결 (대책 없음). */
export function buildTraitScaleIntegratedNarrative(
  scale: EgoOkScaleScore,
  trait: string,
  strengthLines: string[],
  cautionLines: string[],
  polarityRow: EgogramPolarityRow,
): TraitScaleIntegratedNarrative {
  const tier = rawScoreToPlus243Tier(scale.raw);
  const band = plus243StageBand(tier.stage);
  const name = EGO_ENERGY_DISPLAY_NAMES[scale.id];
  const { posPct, negPct } = egoPolaritySharePercents(scale.positiveRaw, scale.negativeRaw);
  const balanced = Math.abs(posPct - negPct) <= TRAIT_POLARITY_GAP_PCT;

  const head = `이번 검사 ${scale.id}(${name})는 ${tier.stage}단계 ${tier.label}, 합 ${scale.raw}점, 긍정 ${posPct}%·부정 ${negPct}%입니다.`;

  if (band === 'deficit') {
    const brief = traitObservationOnly(trait);
    const body = brief
      ? `${head} 에너지가 낮아 ${scale.id} 특성은 평소 잘 드러나지 않거나 약합니다. ${brief}`
      : `${head} 에너지가 낮아 ${scale.id} 특성은 평소 잘 드러나지 않거나 약합니다.`;
    return { body };
  }

  const energy =
    band === 'excess'
      ? `에너지가 높아 ${scale.id} 특성이 뚜렷하게 나타날 수 있습니다.`
      : `에너지가 중간 수준이라 ${scale.id} 특성이 상황에 맞게 적당한 강도로 나타날 수 있습니다.`;

  const core = traitObservationOnly(trait);
  const posSentence = firstObservationalSentence([...strengthLines, ...polarityRow.strengths]);
  const posClause = snippetToNominalClause(posSentence || phraseKernel(core));
  const negClause = snippetToNominalClause(negativeSnippet(scale.id, band, cautionLines));

  let manifest: string;
  if (balanced) {
    const posPart = posClause || `${scale.id}의 긍정적 면`;
    const negPart = negClause || `${scale.id}의 부정적 면`;
    manifest = `긍정·부정 비율이 비슷합니다. 긍정적으로는 ${posPart}이 나타날 수 있으며, 부정적으로는 ${negPart}도 함께 나타날 수 있습니다.`;
    if (core && !posSentence && !negClause) {
      manifest = `${core} ${manifest}`;
    }
  } else if (posPct > negPct) {
    manifest = posClause
      ? `긍정 ${posPct}%가 부정 ${negPct}%보다 높습니다. 긍정적으로는 ${posClause}이 두드러질 수 있습니다.`
      : `긍정 ${posPct}%가 부정 ${negPct}%보다 높아 ${scale.id} 특성이 긍정적으로 나타날 수 있습니다.`;
    if (negClause) {
      manifest += ` 부정적으로는 ${negClause}도 함께 보일 수 있습니다.`;
    }
  } else {
    manifest = negClause
      ? `부정 ${negPct}%가 긍정 ${posPct}%보다 높습니다. 부정적으로는 ${negClause}이 두드러질 수 있습니다.`
      : `부정 ${negPct}%가 긍정 ${posPct}%보다 높아 ${scale.id} 특성이 부정적으로 나타날 수 있습니다.`;
    if (posClause) {
      manifest += ` 긍정적으로는 ${posClause}도 함께 나타날 수 있습니다.`;
    }
  }

  return { body: `${head} ${energy} ${manifest}`.replace(/\s+/g, ' ').trim() };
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
};

export function buildIntegratedTraitSections(report: EgoOkReport): IntegratedTraitSection {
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
      ),
      raw: s.raw,
      plusEntry: report.pattern243Plus.byScale[s.id],
    };
  });

  const pairLines = buildCounselorPairAndAdultGuidance(report.egogram).slice(0, 4);

  const composite = [
    buildEgogramContourSummary(report.egogram),
    `오케이그램 인생태도 「${report.lifePosition.kind}」 — ${report.lifePosition.summary}`,
    buildTraitPolaritySynthesis(report.egogram),
    '에너지는 한곳에 과몰입되거나 잠시 쉬는 상태일 수 있으며, 이는 고치려는 결함이라기보다 재배치·조율의 대상으로 이해하는 것이 도움이 됩니다.',
  ].join(' ');

  return {
    contour: buildEgogramContourSummary(report.egogram),
    scaleBlocks,
    dynamics: pairLines,
    composite,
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
