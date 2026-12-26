import { classifyEgogramContour, type EgogramContourKind } from '@/lib/egoOkEgogramContour';
import type { EgogramPolarityRow } from '@/lib/egoOkEgogramPolarity';
import { getManualNineStageBlock } from '@/lib/egogramManualNineStage';
import { plus243StageBand, rawScoreToPlus243Tier } from '@/lib/egogram243Plus';
import { egoPolaritySharePercents } from '@/lib/egoOkScaleTraitNarrative';
import { applyEgoOkReportPlainWording } from '@/lib/egoOkReportPlainWording';
import type { EgoOkReport, EgoScaleId, LifePositionKind, OkScaleId } from '@/lib/egoOkScoring';

type ScoredClause = { score: number; text: string };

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

type EnergyProfile = {
  tier: 'veryLow' | 'low' | 'moderate' | 'high' | 'veryHigh';
  meanStage: number;
  influence: number;
  allDeficit: boolean;
  allExcess: boolean;
};

const JARGON_STRIP =
  /(?:\b(?:CP|NP|FC|AC)\b|243\+?|이고그램|오케이(?:그램)?|비판적\s*부모|양육적\s*부모|자유로운\s*아이|순응하는\s*아이|어른\s*자아|어른\s*기능|\d+%|\d+\s*점|\d+\s*단계|N형|역N형|V형|역V형|M형|평탄형|복합형|인생태도|243)/gi;

/** 수치·전문 용어 제거 — 전체적인 성격특성 장·단점 전용 */
export function sanitizeTraitOverviewPlainText(input: string): string {
  let t = input.replace(JARGON_STRIP, ' ').replace(/\s+/g, ' ').trim();
  t = t.replace(/\(\s*\)/g, '');
  t = t.replace(/^[,，·\s]+|[,，·\s]+$/g, '');
  return t;
}

/** 완성된 문장 조각만 통과 — 깨진 「려는」「을 쓰려는」 등 제거 */
function isValidClause(text: string): boolean {
  const t = text.trim();
  if (t.length < 6) return false;
  if (/\(\s*\)/.test(t)) return false;
  if (/을 쓰려는|을 쓰려|하려는\s*·|있습니다한|태도가한|부정\s*·|·\s*·|하는\s+려는/.test(t)) return false;
  if (/^부정$/i.test(t)) return false;
  if (/습니다한|경향이 겹치면 부담/.test(t) && t.length < 12) return false;
  if (/\s로\s+고정/.test(t) || /^로\s+고정/.test(t)) return false;
  return true;
}

const POLARITY_STRENGTH_CLAUSE: Record<EgoScaleId, string[]> = {
  CP: [
    '원칙과 규칙으로 질서를 지키려는 면이 있습니다.',
    '책임감 있게 마무리하려는 태도가 보입니다.',
  ],
  NP: [
    '남을 돌보고 마음의 안전감을 주려는 면이 있습니다.',
    '공감과 격려로 관계를 살리려는 태도가 보입니다.',
  ],
  A: [
    '사실을 모아 차분히 판단하려는 면이 있습니다.',
    '상황을 정리해 합리적으로 선택하려는 태도가 보입니다.',
  ],
  FC: [
    '창의와 즐거움으로 분위기를 밝히려는 면이 있습니다.',
    '감정을 솔직히 표현하려는 태도가 보입니다.',
  ],
  AC: [
    '협력과 맞춤으로 팀을 이어가려는 면이 있습니다.',
    '주변 눈치를 살피며 갈등을 줄이려는 태도가 보입니다.',
  ],
};

const POLARITY_CAUTION_CLAUSE: Record<EgoScaleId, string[]> = {
  CP: [
    '비판과 통제가 잦아지면 관계가 경직되기 쉽습니다.',
    '옳고 그름에 집착하면 유연성이 줄어들 수 있습니다.',
  ],
  NP: [
    '남의 일까지 떠안으면 지치고 서운함이 쌓일 수 있습니다.',
    '거절하지 못하고 맞추다 소진되기 쉽습니다.',
  ],
  A: [
    '감정을 늦게 표현하면 차갑게 비칠 수 있습니다.',
    '일만 앞세우면 관계의 니즈를 놓치기 쉽습니다.',
  ],
  FC: [
    '즉흥과 충동이 커지면 약속과 책임이 흔들릴 수 있습니다.',
    '쾌락이 앞서면 주변에 부담으로 느껴질 수 있습니다.',
  ],
  AC: [
    '착한 사람 역할에 맞추다 속마음이 쌓일 수 있습니다.',
    '자기비하와 순응이 겹치면 자존감이 깎일 수 있습니다.',
  ],
};

const CONTOUR_PLAIN: Record<EgogramContourKind, { strength: string; weakness: string }> = {
  N: {
    strength: '규칙과 약속을 지키며 배려로 관계를 이어가려는 면이 보입니다.',
    weakness: '결정을 미루거나 모두를 만족시키려다 지칠 여지가 있습니다.',
  },
  'inverted-N': {
    strength: '감정과 표현이 살아 있어 추진력이 느껴집니다.',
    weakness: '규칙 감각과 온기가 약할 때 밀어붙이는 쪽으로 갈 수 있습니다.',
  },
  V: {
    strength: '여러 역할을 고르게 쓰려는 균형이 보입니다.',
    weakness: '한쪽으로 치우칠 때 극단이 커지기 쉽습니다.',
  },
  M: {
    strength: '생각과 조율로 상황을 정리하려는 면이 중심에 있습니다.',
    weakness: '감정과 놀이가 약해 차갑게 보일 수 있습니다.',
  },
  flat: {
    strength: '치우침 없이 여러 방식을 고르게 쓰는 편입니다.',
    weakness: '뚜렷한 강점이 잘 드러나지 않을 수 있습니다.',
  },
  mixed: {
    strength: '상황에 따라 다른 면을 꺼내 쓰는 유연함이 있습니다.',
    weakness: '패턴이 들쭉날쭉해 스스로도 헷갈릴 수 있습니다.',
  },
};

const LIFE_STRENGTH: Record<LifePositionKind, string> = {
  자타긍정: '나와 주변을 함께 괜찮다고 받아들이려는 마음이 깔려 있습니다.',
  자타부정: '',
  자타평평형: '',
  타인긍정: '남을 믿고 돕는 쪽으로 마음이 기울어 있습니다.',
  타인부정: '',
  자기긍정: '자기 원칙과 자유를 지키려는 태도가 보입니다.',
  자기부정: '',
};

const LIFE_WEAKNESS: Record<LifePositionKind, string> = {
  자타긍정: '',
  자타부정: '나와 세상 모두를 힘들게 느끼기 쉬운 방어적 기질이 깔릴 수 있습니다.',
  자타평평형: '',
  타인긍정: '스스로를 소홀히하거나 욕구를 누르기 쉽습니다.',
  타인부정: '',
  자기긍정: '남을 경계하거나 거리두기 쉬운 면이 있습니다.',
  자기부정: '',
};

function analyzeEnergyProfile(report: EgoOkReport): EnergyProfile {
  const stages = report.egogram.map((s) => rawScoreToPlus243Tier(s.raw).stage);
  const meanStage = stages.reduce((a, b) => a + b, 0) / stages.length;
  const allDeficit = stages.every((s) => s <= 3);
  const allExcess = stages.every((s) => s >= 7);

  let tier: EnergyProfile['tier'] = 'moderate';
  let influence = 0.88;

  if (allDeficit || meanStage < 2.4) {
    tier = 'veryLow';
    influence = 0.18;
  } else if (meanStage < 3.4) {
    tier = 'low';
    influence = 0.42;
  } else if (allExcess || meanStage >= 7.6) {
    tier = 'veryHigh';
    influence = 1.15;
  } else if (meanStage >= 6.3) {
    tier = 'high';
    influence = 1.02;
  }

  return { tier, meanStage, influence, allDeficit, allExcess };
}

function stageOf(report: EgoOkReport, id: EgoScaleId): number {
  const scale = report.egogram.find((s) => s.id === id)!;
  return rawScoreToPlus243Tier(scale.raw).stage;
}

function pushClause(out: ScoredClause[], score: number, raw: string, energy: EnergyProfile) {
  const text = sanitizeTraitOverviewPlainText(raw);
  if (!isValidClause(text)) return;
  const scaled = score * energy.influence;
  if (scaled < 0.12) return;
  out.push({ score: scaled, text });
}

/** 2순위: 쌍 관계 (부모·아이) — 에너지가 낮으면 가중치 자동 축소 */
function collectPairRelationClauses(report: EgoOkReport, energy: EnergyProfile): {
  strengths: ScoredClause[];
  weaknesses: ScoredClause[];
} {
  const cp = stageOf(report, 'CP');
  const np = stageOf(report, 'NP');
  const fc = stageOf(report, 'FC');
  const ac = stageOf(report, 'AC');
  const parentActive = Math.min(cp, np) / 6;
  const childActive = Math.min(fc, ac) / 6;
  const pairW = Math.max(0.2, energy.influence) * 2.4;

  const strengths: ScoredClause[] = [];
  const weaknesses: ScoredClause[] = [];

  const parentGap = np - cp;
  if (parentGap >= 2 && np >= 4) {
    pushClause(
      strengths,
      pairW * parentActive,
      '따뜻함과 돌봄이 원칙·책임보다 앞서 관계를 부드럽게 만드는 흐름이 있습니다.',
      energy,
    );
  } else if (parentGap === 1 && cp >= 4 && np >= 4) {
    pushClause(
      strengths,
      pairW * parentActive * 0.95,
      '따뜻한 돌봄이 원칙·책임보다 한 걸음 높아, 책임 쪽 말투도 잠깐 부드럽게 끌려 가기 쉽습니다.',
      energy,
    );
  } else if (parentGap <= -2 && cp >= 4) {
    pushClause(
      weaknesses,
      pairW * parentActive,
      '원칙·책임과 비판이 돌봄보다 앞서면 주변이 위축되기 쉽습니다.',
      energy,
    );
  } else if (parentGap === -1 && cp >= 4 && np >= 4) {
    pushClause(
      weaknesses,
      pairW * parentActive * 0.95,
      '원칙·책임이 따뜻함보다 한 걸음 높아, 돌봄 쪽에도 단단한 말투가 잠깐 스며들기 쉽습니다.',
      energy,
    );
  } else if (parentGap === 0 && cp >= 4 && np >= 4) {
    pushClause(
      strengths,
      pairW * parentActive * 0.9,
      '원칙·책임과 따뜻함이 비슷한 높이로 맞물려, 서로를 잠깐씩 끌어당기며 안정감을 줍니다.',
      energy,
    );
  }

  const childGap = fc - ac;
  if (childGap >= 2 && fc >= 4) {
    pushClause(
      strengths,
      pairW * childActive,
      '표현과 즐거움이 맞춤보다 앞서 활력을 줍니다.',
      energy,
    );
  } else if (childGap === 1 && fc >= 4 && ac >= 4) {
    pushClause(
      strengths,
      pairW * childActive * 0.92,
      '표현과 즐거움이 맞춤보다 한 걸음 높아, 맞추는 쪽도 잠깐 더 가볍게 움직이기 쉽습니다.',
      energy,
    );
  } else if (childGap <= -2 && ac >= 4) {
    pushClause(
      weaknesses,
      pairW * childActive,
      '순응(배려·눈치)과 양보가 표현을 눌러 속마음이 쌓이기 쉽습니다.',
      energy,
    );
  } else if (childGap === -1 && fc >= 4 && ac >= 4) {
    pushClause(
      weaknesses,
      pairW * childActive * 0.92,
      '순응(눈치)이 표현보다 한 걸음 앞서, 즐거움 쪽도 잠깐 눌려 보이기 쉽습니다.',
      energy,
    );
  } else if (childGap === 0 && fc >= 4 && ac >= 4) {
    pushClause(
      strengths,
      pairW * childActive * 0.85,
      '즐거움과 협조가 비슷한 높이로 맞물려, 서로를 잠깐씩 끌어당기며 관계가 부드럽게 이어집니다.',
      energy,
    );
  }

  const a = stageOf(report, 'A');
  if (a >= 6 && (cp + np) / 2 >= a + 2) {
    pushClause(
      weaknesses,
      pairW * 0.7,
      '부모 쪽 에너지가 판단보다 높아 감정보다 규칙이 먼저 나올 수 있습니다.',
      energy,
    );
  }
  if (a >= 6 && a >= (fc + ac) / 2 + 2) {
    pushClause(
      strengths,
      pairW * 0.75,
      '차분한 판단이 양쪽 감정을 묶어 주는 역할을 합니다.',
      energy,
    );
  }

  return { strengths, weaknesses };
}

/** 3순위: 부정성 사용 빈도(긍·부 비율) */
function collectPolarityClauses(
  report: EgoOkReport,
  packs: Record<EgoScaleId, ScaleTraitPack>,
  polarityById: Record<EgoScaleId, EgogramPolarityRow>,
  energy: EnergyProfile,
): { strengths: ScoredClause[]; weaknesses: ScoredClause[] } {
  const strengths: ScoredClause[] = [];
  const weaknesses: ScoredClause[] = [];
  const polW = Math.max(0.25, energy.influence) * 1.6;

  for (const id of ['CP', 'NP', 'A', 'FC', 'AC'] as const) {
    const scale = report.egogram.find((s) => s.id === id)!;
    const stage = rawScoreToPlus243Tier(scale.raw).stage;
    if (stage <= 3) continue;

    const { negPct, posPct } = egoPolaritySharePercents(scale.positiveRaw, scale.negativeRaw);
    const stageScale = stage / 6;

    if (negPct <= 45 || packs[id].posLean) {
      for (const line of POLARITY_STRENGTH_CLAUSE[id]) {
        pushClause(strengths, polW * stageScale * (posPct >= 55 ? 1.15 : 1), line, energy);
      }
    }

    if (negPct >= 48 || packs[id].negLean) {
      const idx = negPct >= 55 ? 1 : 0;
      const cautionFromCopy = polarityById[id].cautions.find((c) => !/부정\s*\d+%/.test(c));
      const line =
        cautionFromCopy && !/5지선다|진술/.test(cautionFromCopy)
          ? cautionPlainFromPolarity(cautionFromCopy)
          : POLARITY_CAUTION_CLAUSE[id][idx]!;
      pushClause(weaknesses, polW * stageScale * (negPct / 50), line, energy);
    }
  }

  return { strengths, weaknesses };
}

function cautionPlainFromPolarity(line: string): string {
  let t = (line.trim().split(/[.。]/)[0] ?? line).trim();
  t = t.replace(/부정\s*\d+%.*?입니다\.?/g, '');
  t = t.replace(/희생형\s*NP\s*로/g, '돌봄만 앞세우는 태도로');
  t = t.replace(/희생형\s*CP\s*로/g, '규칙만 앞세우는 태도로');
  t = sanitizeTraitOverviewPlainText(t);
  if (!t.endsWith('습니다') && !t.endsWith('요') && !t.endsWith('다')) {
    if (/면|으면/.test(t)) return t.endsWith('.') ? t : `${t}.`;
    return `${t} 수 있습니다.`;
  }
  return t.endsWith('.') ? t : `${t}.`;
}

/** 4순위: 오케이 막대·인생태도 방향 */
function collectOkClauses(report: EgoOkReport, energy: EnergyProfile): {
  strengths: ScoredClause[];
  weaknesses: ScoredClause[];
} {
  const okW = Math.max(0.15, energy.influence) * 0.9;
  const byId = Object.fromEntries(report.okgram.map((s) => [s.id, s.raw])) as Record<OkScaleId, number>;
  const strengths: ScoredClause[] = [];
  const weaknesses: ScoredClause[] = [];

  const poles: { id: OkScaleId; hi: string; lo: string; kind: 'strength' | 'weakness' }[] = [
    { id: 'U+', hi: '사람의 좋은 면을 먼저 보려는 태도가 있습니다.', lo: '', kind: 'strength' },
    { id: 'U-', hi: '', lo: '남을 의심하거나 실망이 앞설 수 있습니다.', kind: 'weakness' },
    { id: 'I+', hi: '스스로를 소중히 여기려는 마음이 있습니다.', lo: '', kind: 'strength' },
    { id: 'I-', hi: '', lo: '자기를 깎아내리거나 부족함을 느끼기 쉽습니다.', kind: 'weakness' },
  ];
  const vals = poles.map((p) => byId[p.id]);
  const mean = vals.reduce((a, b) => a + b, 0) / vals.length;

  for (const p of poles) {
    const delta = byId[p.id] - mean;
    if (p.kind === 'strength' && delta >= 2 && p.hi) {
      pushClause(strengths, okW * (1 + delta / 12), p.hi, energy);
    }
    if (p.kind === 'weakness' && delta >= 1.5 && p.lo) {
      pushClause(weaknesses, okW * (1 + delta / 10), p.lo, energy);
    }
  }

  const lifeS = LIFE_STRENGTH[report.lifePosition.kind];
  const lifeW = LIFE_WEAKNESS[report.lifePosition.kind];
  if (lifeS) pushClause(strengths, okW * 1.05, lifeS, energy);
  if (lifeW) pushClause(weaknesses, okW * 1.05, lifeW, energy);

  return { strengths, weaknesses };
}

function collectEnergyLeadClauses(energy: EnergyProfile): {
  strengths: ScoredClause[];
  weaknesses: ScoredClause[];
} {
  const strengths: ScoredClause[] = [];
  const weaknesses: ScoredClause[] = [];

  switch (energy.tier) {
    case 'veryLow':
      pushClause(
        strengths,
        10,
        '전반 에너지가 매우 낮아 평소 성격을 좌우하는 힘이 약한 편이지만, 관계를 지키려는 작은 의지는 남아 있습니다.',
        { ...energy, influence: 1 },
      );
      pushClause(
        weaknesses,
        10,
        '에너지가 충분히 오르기 전에는 뚜렷한 습관이나 강한 성향이 겉으로 잘 드러나지 않습니다.',
        { ...energy, influence: 1 },
      );
      break;
    case 'low':
      pushClause(
        strengths,
        8,
        '에너지가 낮은 편이라 성격의 윤곽은 부드럽지만, 꾸준히 키우면 살아날 여지가 있습니다.',
        { ...energy, influence: 1 },
      );
      pushClause(
        weaknesses,
        7,
        '힘이 모이기 전에는 맞추거나 물러서는 쪽으로만 비칠 수 있습니다.',
        { ...energy, influence: 1 },
      );
      break;
    case 'veryHigh':
      pushClause(
        strengths,
        7,
        '전반 에너지가 높아 기질이 곧고 또렷하게 드러나기 쉽습니다.',
        { ...energy, influence: 1 },
      );
      pushClause(
        weaknesses,
        6,
        '에너지가 모두 높으면 작은 자극에도 반응이 커져 피로가 빠르게 쌓일 수 있습니다.',
        { ...energy, influence: 1 },
      );
      break;
    case 'high':
      pushClause(
        strengths,
        5,
        '에너지가 풍부해 관심사와 태도가 분명하게 나타납니다.',
        { ...energy, influence: 1 },
      );
      break;
    default:
      break;
  }

  return { strengths, weaknesses };
}

function mergeTopClauses(candidates: ScoredClause[], limit: number): string[] {
  const sorted = [...candidates].sort((a, b) => b.score - a.score);
  const seen = new Set<string>();
  const out: string[] = [];
  for (const c of sorted) {
    const key = c.text.replace(/\s/g, '').slice(0, 24);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(c.text);
    if (out.length >= limit) break;
  }
  return out;
}

function ensurePeriod(s: string): string {
  const t = s.trim();
  if (!t) return '';
  if (/[。.!?]$/.test(t)) return t;
  return `${t}.`;
}

function composeParagraph(clauses: string[], fallback: string): string {
  const parts = clauses.map(ensurePeriod).filter(Boolean);
  if (!parts.length) return fallback;
  if (parts.length === 1) return parts[0]!;
  return `${parts[0]} ${parts.slice(1, 3).join(' ')}`.trim();
}

const LOW_ENERGY_STRENGTH =
  '전반 에너지가 매우 낮아 일상에서 성격이 크게 드러나기보다 조용하고 위축된 편으로 보일 수 있으며, 그 안에서도 관계를 지키려는 작은 따뜻함은 키워 갈 수 있습니다.';

const LOW_ENERGY_WEAKNESS =
  '에너지가 낮을 때는 부정적인 습관이나 사람과 자신을 바라보는 마음가짐도 성격에 미치는 영향이 작아, 무리하게 자신을 정의하기보다 몸과 마음을 돌보는 것이 먼저입니다.';

const VERY_HIGH_STRENGTH_FALLBACK =
  '에너지가 전반적으로 높아 태도와 습관이 분명하게 드러나며, 그 안에서도 균형을 찾으려는 면이 보입니다.';

const VERY_HIGH_WEAKNESS_FALLBACK =
  '에너지가 모두 높을 때는 부정적 반응도 함께 커져 갈등이 빠르게 번질 수 있으니, 쉬는 시간과 표현 조절이 도움이 됩니다.';

export function buildMultidimensionalPlainStrengths(
  report: EgoOkReport,
  packs: Record<EgoScaleId, ScaleTraitPack>,
  polarityById: Record<EgoScaleId, EgogramPolarityRow>,
): string {
  const energy = analyzeEnergyProfile(report);
  if (energy.tier === 'veryLow') {
    return sanitizeTraitOverviewPlainText(LOW_ENERGY_STRENGTH);
  }

  const candidates: ScoredClause[] = [];

  candidates.push(...collectEnergyLeadClauses(energy).strengths);

  const contour = CONTOUR_PLAIN[classifyEgogramContour(report.egogram)];
  pushClause(candidates, 3.2 * energy.influence, contour.strength, energy);

  candidates.push(...collectPairRelationClauses(report, energy).strengths);
  candidates.push(...collectPolarityClauses(report, packs, polarityById, energy).strengths);
  candidates.push(...collectOkClauses(report, energy).strengths);

  const top = mergeTopClauses(candidates, 3);
  const fallback =
    energy.tier === 'veryHigh' ? VERY_HIGH_STRENGTH_FALLBACK : '관계와 일상에서 자신만의 균형을 찾으려는 면이 무난하게 보입니다.';
  return applyEgoOkReportPlainWording(sanitizeTraitOverviewPlainText(composeParagraph(top, fallback)));
}

export function buildMultidimensionalPlainWeaknesses(
  report: EgoOkReport,
  packs: Record<EgoScaleId, ScaleTraitPack>,
  polarityById: Record<EgoScaleId, EgogramPolarityRow>,
): string {
  const energy = analyzeEnergyProfile(report);

  if (energy.tier === 'veryLow') {
    return sanitizeTraitOverviewPlainText(LOW_ENERGY_WEAKNESS);
  }

  const candidates: ScoredClause[] = [];

  candidates.push(...collectEnergyLeadClauses(energy).weaknesses);
  pushClause(candidates, 2.8 * energy.influence, CONTOUR_PLAIN[classifyEgogramContour(report.egogram)].weakness, energy);

  candidates.push(...collectPairRelationClauses(report, energy).weaknesses);
  candidates.push(...collectPolarityClauses(report, packs, polarityById, energy).weaknesses);
  candidates.push(...collectOkClauses(report, energy).weaknesses);

  const top = mergeTopClauses(candidates, 3);
  const fallback =
    energy.tier === 'veryHigh'
      ? VERY_HIGH_WEAKNESS_FALLBACK
      : '스트레스가 쌓이면 평소보다 경직되거나 마음이 닫히는 순간이 있을 수 있어, 숨 고르기와 표현을 챙기면 도움이 됩니다.';
  return applyEgoOkReportPlainWording(sanitizeTraitOverviewPlainText(composeParagraph(top, fallback)));
}