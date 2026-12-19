import {
  classifyEgogramContour,
  type EgogramContourKind,
} from '@/lib/egoOkEgogramContour';
import type { EgogramPolarityRow } from '@/lib/egoOkEgogramPolarity';
import { getManualNineStageBlock } from '@/lib/egogramManualNineStage';
import { plus243StageBand, rawScoreToPlus243Tier } from '@/lib/egogram243Plus';
import { egoPolaritySharePercents } from '@/lib/egoOkScaleTraitNarrative';
import type { EgoOkReport, EgoScaleId, LifePositionKind, OkScaleId } from '@/lib/egoOkScoring';
import type { plus243StageBand } from '@/lib/egogram243Plus';

type ScoredPhrase = { score: number; text: string };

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

const JARGON_STRIP =
  /(?:\b(?:CP|NP|FC|AC)\b|243\+?|이고그램|오케이(?:그램)?|비판적\s*부모|양육적\s*부모|자유로운\s*아이|순응하는\s*아이|성인\s*자아|성인\s*기능|\d+%|\d+\s*점|\d+\s*단계|N형|역N형|V형|역V형|M형|평탄형|복합형|인생태도|NP|243)/gi;

/** 수치·전문 용어 제거 — 전체적인 성격특성 장·단점 전용 */
export function sanitizeTraitOverviewPlainText(input: string): string {
  let t = input.replace(JARGON_STRIP, ' ').replace(/\s+/g, ' ').trim();
  t = t.replace(/^[,，·\s]+|[,，·\s]+$/g, '');
  return t;
}

const CONTOUR_PLAIN: Record<
  EgogramContourKind,
  { strength: string; weakness: string; weight: number }
> = {
  N: {
    strength: '기준을 세우고 배려로 관계를 지탱하려는',
    weakness: '결정을 미루거나 모두를 만족시키려다 지치기 쉬운',
    weight: 1.1,
  },
  'inverted-N': {
    strength: '감정과 표현이 살아 있어 추진력이 있는',
    weakness: '기준과 온기가 약할 때 밀어붙이기 쉬운',
    weight: 1.1,
  },
  V: {
    strength: '규범·따뜻함·표현·맞춤이 고르게 쓰이는',
    weakness: '판단이 흔들릴 때 극단으로 치우치기 쉬운',
    weight: 1,
  },
  M: {
    strength: '생각과 조율로 상황을 정리하려는',
    weakness: '감정·놀이·맞춤이 약해 차갑게 보이기 쉬운',
    weight: 1,
  },
  flat: {
    strength: '여러 방식을 고르게 쓰려는',
    weakness: '한 가지 강점이 잘 드러나지 않기 쉬운',
    weight: 0.85,
  },
  mixed: {
    strength: '상황마다 다른 면을 꺼내 쓰는',
    weakness: '패턴이 들쭉날쭉해 예측이 어려울 수 있는',
    weight: 0.8,
  },
};

const LIFE_POSITION_PLAIN: Record<
  LifePositionKind,
  { strengths: string[]; weaknesses: string[]; boost: number }
> = {
  자타긍정: {
    strengths: ['나와 주변을 함께 괜찮다고 받아들이려는', '관계와 자기 모두에 여유가 있는'],
    weaknesses: [],
    boost: 1.2,
  },
  자타부정: {
    strengths: [],
    weaknesses: ['나와 세상 모두를 힘들게 느끼기 쉬운', '방어적이거나 위축되기 쉬운'],
    boost: 1.2,
  },
  타인긍정: {
    strengths: ['남을 믿고 돕으려는', '주변에 따뜻한 시선을 두는'],
    weaknesses: ['스스로를 소홀히하거나 자기 욕구를 누르기 쉬운'],
    boost: 1.1,
  },
  자기긍정: {
    strengths: ['자기 기준과 자유를 지키려는', '스스로를 인정하려는'],
    weaknesses: ['남을 경계하거나 거리두기 쉬운'],
    boost: 1.1,
  },
};

const OK_POLE_PLAIN: Record<
  OkScaleId,
  { strength: string; weakness: string }
> = {
  'U+': { strength: '사람의 좋은 면을 먼저 보려는', weakness: '' },
  'U-': { strength: '', weakness: '남을 의심하거나 실망하기 쉬운' },
  'I+': { strength: '스스로를 소중히 여기는', weakness: '' },
  'I-': { strength: '', weakness: '자기를 깎아내리거나 부족함을 느끼기 쉬운' },
};

function energyWeight(stage: number): number {
  if (stage >= 7) return 1.28;
  if (stage <= 3) return 0.62;
  return 1;
}

function polarityBandWeight(negPct: number): { strength: number; weakness: number } {
  if (negPct <= 40) return { strength: 1.15, weakness: 0.75 };
  if (negPct <= 50) return { strength: 1.05, weakness: 0.9 };
  if (negPct <= 55) return { strength: 0.95, weakness: 1.05 };
  return { strength: 0.82, weakness: 1.18 };
}

function shortClause(line: string): string {
  let t = (line.trim().split(/[.。]/)[0] ?? line).trim();
  t = t.replace(/\s*할 수 있습니다\.?$/, '');
  t = t.replace(/\s*합니다\.?$/, '');
  if (t.length > 42) {
    const cut = t.search(/[,，]/);
    if (cut > 8) t = t.slice(0, cut);
  }
  return sanitizeTraitOverviewPlainText(t);
}

function cautionToWeaknessPhrase(line: string): string {
  let t = shortClause(line);
  t = t.replace(/(?:이면|하면|될 수 있습니다|줄어듭니다|떨어지기|커질|이어질).*$/, '').trim();
  if (!t) return '';
  if (/잦아|집착|통제|잔소리|과잉|거절|죄책|번아웃|차갑|회피|충동|무모|삼키|억압|자기비하/.test(t)) {
    return t.endsWith('한') || t.endsWith('는') ? t : `${t}한`;
  }
  return t;
}

function strengthLineToPhrase(line: string): string {
  const t = shortClause(line);
  if (!t) return '';
  if (/힘$|능력$|리더십$|능$/.test(t)) {
    return t.replace(/힘$/, '려는').replace(/능력$/, '하려는').replace(/리더십$/, '을 쓰려는');
  }
  if (/합니다$|줍니다$/.test(line)) {
    return `${t}하려는`;
  }
  return t.endsWith('는') || t.endsWith('은') ? t : `${t}한`;
}

function joinAdjectivePhrases(parts: string[]): string {
  const k = parts.map((p) => p.trim()).filter(Boolean);
  if (!k.length) return '';
  if (k.length === 1) return k[0]!;
  if (k.length === 2) return `${k[0]}·${k[1]}`;
  return `${k[0]}·${k[1]}·${k[2]}`;
}

function pushPhrase(out: ScoredPhrase[], score: number, raw: string) {
  const text = sanitizeTraitOverviewPlainText(raw);
  if (!text || text.length < 2) return;
  out.push({ score, text });
}

function collectScaleStrengths(
  report: EgoOkReport,
  pack: ScaleTraitPack,
  polarityRow: EgogramPolarityRow,
): ScoredPhrase[] {
  const scale = report.egogram.find((s) => s.id === pack.scaleId)!;
  const stage = rawScoreToPlus243Tier(scale.raw).stage;
  const { negPct } = egoPolaritySharePercents(scale.positiveRaw, scale.negativeRaw);
  const w = energyWeight(stage) * polarityBandWeight(negPct).strength;
  const out: ScoredPhrase[] = [];

  if (pack.band === 'deficit') return out;

  for (const line of polarityRow.strengths.slice(0, 2)) {
    const phrase = strengthLineToPhrase(line);
    pushPhrase(out, w * 2.2, phrase);
  }

  for (const line of getManualNineStageBlock(pack.scaleId, stage).strengths.slice(0, 2)) {
    pushPhrase(out, w * 1.4, strengthLineToPhrase(line));
  }

  const posK = pack.posLean || pack.balanced ? pack.posKeywords : [];
  for (const kw of posK.slice(0, 3)) {
    pushPhrase(out, w * 1.1, kw.endsWith('한') ? kw : `${kw}한`);
  }

  if (pack.band === 'excess' && pack.posLean) {
    for (const kw of pack.baseKeywords.slice(0, 2)) {
      if (!/비판|엄격|충동|자기중심/.test(kw)) {
        pushPhrase(out, w * 0.9, `${kw}한`);
      }
    }
  }

  return out;
}

function collectScaleWeaknesses(report: EgoOkReport, pack: ScaleTraitPack, polarityRow: EgogramPolarityRow): ScoredPhrase[] {
  const scale = report.egogram.find((s) => s.id === pack.scaleId)!;
  const stage = rawScoreToPlus243Tier(scale.raw).stage;
  const { negPct } = egoPolaritySharePercents(scale.positiveRaw, scale.negativeRaw);
  const w = energyWeight(stage) * polarityBandWeight(negPct).weakness;
  const out: ScoredPhrase[] = [];
  const cautions = getManualNineStageBlock(pack.scaleId, stage).cautions.filter(Boolean);

  if (pack.band === 'excess' || pack.negLean) {
    for (const line of polarityRow.cautions.slice(0, 2)) {
      const phrase = cautionToWeaknessPhrase(line);
      pushPhrase(out, w * 2, phrase);
    }
  }

  for (const line of cautions.slice(0, 2)) {
    pushPhrase(out, w * 1.5, cautionToWeaknessPhrase(line));
  }

  for (const kw of pack.negKeywords.slice(0, 3)) {
    pushPhrase(out, w * 1.2, kw.endsWith('한') ? kw : `${kw}한`);
  }

  if (pack.band === 'excess') {
    const trait = sanitizeTraitOverviewPlainText(
      (getManualNineStageBlock(pack.scaleId, stage).trait.split(/[,，]/)[0] ?? '').trim(),
    );
    if (trait && /지나치|과하|엄격|무감정|충동|자기중심|순응/.test(trait)) {
      pushPhrase(out, w * 1.3, trait.endsWith('한') ? trait : `${trait}한`);
    }
  }

  return out;
}

function collectOkPhrases(report: EgoOkReport): { strengths: ScoredPhrase[]; weaknesses: ScoredPhrase[] } {
  const byId = Object.fromEntries(report.okgram.map((s) => [s.id, s.raw])) as Record<OkScaleId, number>;
  const vals = (['U+', 'U-', 'I+', 'I-'] as const).map((id) => byId[id]);
  const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
  const strengths: ScoredPhrase[] = [];
  const weaknesses: ScoredPhrase[] = [];

  for (const id of ['U+', 'U-', 'I+', 'I-'] as const) {
    const delta = byId[id] - mean;
    const copy = OK_POLE_PLAIN[id];
    if (delta >= 2 && copy.strength) {
      pushPhrase(strengths, 1 + delta / 8, copy.strength);
    }
    if (delta >= 1 && copy.weakness) {
      pushPhrase(weaknesses, 1 + delta / 6, copy.weakness);
    }
  }

  const uGap = report.lifePosition.uAxis;
  const iGap = report.lifePosition.iAxis;
  if (uGap >= 3) pushPhrase(strengths, 1.15, '남을 믿고 온기 있게 대하려는');
  if (uGap <= -3) pushPhrase(weaknesses, 1.15, '남에게 엄격하거나 실망이 큰');
  if (iGap >= 3) pushPhrase(strengths, 1.15, '자기 감정과 욕구를 살리려는');
  if (iGap <= -3) pushPhrase(weaknesses, 1.15, '자기를 억누르거나 맞추기만 하는');

  const life = LIFE_POSITION_PLAIN[report.lifePosition.kind];
  for (const s of life.strengths) {
    pushPhrase(strengths, life.boost, s);
  }
  for (const w of life.weaknesses) {
    pushPhrase(weaknesses, life.boost, w);
  }

  return { strengths, weaknesses };
}

function mergeTopPhrases(candidates: ScoredPhrase[], limit: number): string[] {
  const sorted = [...candidates].sort((a, b) => b.score - a.score);
  const seen = new Set<string>();
  const out: string[] = [];
  for (const c of sorted) {
    const key = c.text.replace(/\s/g, '');
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(c.text);
    if (out.length >= limit) break;
  }
  return out;
}

function composeStrengthParagraph(phrases: string[]): string {
  if (!phrases.length) {
    return '일상과 관계에서 자신만의 균형을 찾으려는 면이 무난하게 보입니다.';
  }
  const a = joinAdjectivePhrases(phrases.slice(0, 3));
  const b = joinAdjectivePhrases(phrases.slice(3, 5));
  if (!b) {
    return `전반적으로 ${a} 성향이 돋보이며, 주변과 스스로를 대하는 방식에 그 기질이 묻어 있습니다.`;
  }
  return `전반적으로 ${a} 성향이 돋보이며, 또한 ${b} 면도 함께 드러납니다.`;
}

function composeWeaknessParagraph(phrases: string[]): string {
  if (!phrases.length) {
    return '스트레스가 쌓이면 평소보다 경직되거나 마음이 닫히는 순간이 있을 수 있어, 숨 고르기와 표현을 챙기면 도움이 됩니다.';
  }
  const a = joinAdjectivePhrases(phrases.slice(0, 3));
  const b = joinAdjectivePhrases(phrases.slice(3, 5));
  if (!b) {
    return `다만 ${a} 경향이 겹치면 피로나 갈등으로 이어지기 쉬우니, 마음의 여유와 선 긋기를 의식하면 좋습니다.`;
  }
  return `다만 ${a} 경향이 겹치면 부담이 커지기 쉽고, ${b} 모습으로도 비칠 수 있습니다.`;
}

export function buildMultidimensionalPlainStrengths(
  report: EgoOkReport,
  packs: Record<EgoScaleId, ScaleTraitPack>,
  polarityById: Record<EgoScaleId, EgogramPolarityRow>,
): string {
  const candidates: ScoredPhrase[] = [];
  const contour = CONTOUR_PLAIN[classifyEgogramContour(report.egogram)];
  pushPhrase(candidates, contour.weight * 2, contour.strength);

  const order: EgoScaleId[] = ['CP', 'NP', 'A', 'FC', 'AC'];
  for (const id of order) {
    candidates.push(...collectScaleStrengths(report, packs[id], polarityById[id]));
  }
  candidates.push(...collectOkPhrases(report).strengths);

  const top = mergeTopPhrases(candidates, 5);
  return sanitizeTraitOverviewPlainText(composeStrengthParagraph(top));
}

export function buildMultidimensionalPlainWeaknesses(
  report: EgoOkReport,
  packs: Record<EgoScaleId, ScaleTraitPack>,
  polarityById: Record<EgoScaleId, EgogramPolarityRow>,
): string {
  const candidates: ScoredPhrase[] = [];
  const contour = CONTOUR_PLAIN[classifyEgogramContour(report.egogram)];
  pushPhrase(candidates, contour.weight * 1.8, contour.weakness);

  const order: EgoScaleId[] = ['CP', 'NP', 'A', 'FC', 'AC'];
  for (const id of order) {
    candidates.push(...collectScaleWeaknesses(report, packs[id], polarityById[id]));
  }
  candidates.push(...collectOkPhrases(report).weaknesses);

  const top = mergeTopPhrases(candidates, 5);
  return sanitizeTraitOverviewPlainText(composeWeaknessParagraph(top));
}