/**
 * 44가지 형태명 — 243+ 9단계(1~9) → 척도별 A/B/C로 매칭
 * @see docs/internal-materials/ego-ok/patterns-44.json
 */
import {
  EGO_SCALE_PATTERN_ORDER,
  formatPlus243PatternLabel,
  isPlus243RecommendedStage,
  rawScoreToPlus243Tier,
  type Plus243Letter,
  type Plus243Stage,
} from '@/lib/egogram243Plus';
import { isDeficitStage, isExcessStage } from '@/lib/egogramManualNineStage';
import type { EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';
import patterns44Source from '../../docs/internal-materials/ego-ok/patterns-44.json';
import patternStyleTagsSource from '../../docs/internal-materials/ego-ok/pattern-style-tags-by-pattern.json';
import { sanitizeEgoOkPatternCopy } from '@/lib/egoOkPatternWording';

export type NineStageScaleProfile = {
  letters: Record<EgoScaleId, Plus243Letter>;
  stages: Record<EgoScaleId, Plus243Stage>;
  /** UI와 동일 — 예: B+, B, C− */
  labels: Record<EgoScaleId, string>;
};

export type Pattern44MatchResult = {
  name: string;
  score: number;
  /** 종합 해석에 쓸 때 최소 신뢰도 */
  confident: boolean;
};

/** 44형 이름을 붙이기 위한 최소 점수 (올B 등 오매칭 방지) */
const PATTERN44_MIN_CONFIDENT_SCORE = 52;

const PATTERN44_LIST = patterns44Source.patterns as readonly {
  name: string;
  dominant: string;
  levels: Partial<Record<EgoScaleId, string>>;
  summary?: string;
}[];

function findPattern44ByDisplayName(displayName: string) {
  const needle = displayName.trim();
  if (!needle) return undefined;
  return PATTERN44_LIST.find((p) => formatPattern44DisplayName(p.name) === needle);
}

function softenPattern44SummaryClause(summary: string): string {
  const clause = summary.split('/')[0]?.trim() || summary.trim();
  return sanitizeEgoOkPatternCopy(
    clause
      .replace(/\s*\([A-Z]{2}[-+]\)/g, '')
      .replace(/감정표현/g, '감정·표현')
      .replace(/책임감이나 사명감/g, '책임·원칙')
      .replace(/합리성/g, '이성·판단')
      .replace(/마음씀씀이/g, '순응·협조')
      .replace(/인정\s*\(/g, '돌봄·배려 (')
      .replace(/\s{2,}/g, ' '),
  );
}

/** 종합 해석 2번째 줄 — 44형 자료 요약을 한 문장으로 */
export function pattern44FormTraitSentence(formDisplayName: string): string | null {
  const hit = findPattern44ByDisplayName(formDisplayName);
  if (!hit?.summary) return null;
  let body = softenPattern44SummaryClause(hit.summary);
  if (body.length > 140) {
    const cut = body.slice(0, 137);
    const last = Math.max(cut.lastIndexOf('.'), cut.lastIndexOf(','), cut.lastIndexOf(' '));
    body = (last > 60 ? cut.slice(0, last) : cut).trim() + '…';
  }
  return `「${formDisplayName}」의 기본 특징은 ${body}`;
}

function applyPatternSummaryNarrativePhrasing(body: string): string {
  return (
    body
      .replace(/감정표현/g, '감정이나 표현')
      .replace(/책임감이 거의 없으며\s*\(CP\)/g, '책임감(CP)이 거의 없으며')
      .replace(/다른사람에 대한 정이 없고\s*\(NP\)/g, '다른사람에 대한 정(NP)이 없고')
      .replace(/이성적이거나 지성적이지도 않고\s*\(A\)/g, '이성적이거나 지성적(A)이지도 않고')
      .replace(/감정·표현이 전혀 없으면서\s*\(FC\)/g, '감정이나 표현(FC)이 전혀 없으면서')
      .replace(/감정이나 표현이 전혀 없으면서\s*\(FC\)/g, '감정이나 표현(FC)이 전혀 없으면서')
      .replace(/고집까지 있는\s*\(AC\)/g, '고집(AC)까지 있는')
      .replace(/\s+/g, ' ')
      .trim()
  );
}

/** 44형 한 문단 특징 — 「형」은 … 책임감(CP)… 정(NP)… 형식 */
export function pattern44FormTraitNarrativeLine(formDisplayName: string): string | null {
  const hit = findPattern44ByDisplayName(formDisplayName);
  if (!hit?.summary) return null;
  let body = sanitizeEgoOkPatternCopy(hit.summary.split('/')[0]!.trim());
  body = body.replace(/\((CP|NP|A|FC|AC)[-+]?\)/g, '($1)');
  body = applyPatternSummaryNarrativePhrasing(body);
  if (!/[.?!…]$/.test(body) && !/다$/.test(body)) {
    body = `${body}.`;
  }
  return `「${formDisplayName}」은 ${body}`;
}

const SCALE_INLINE: Record<EgoScaleId, string> = {
  CP: '책임감(CP)',
  NP: '정(NP)',
  A: '이성·판단(A)',
  FC: '감정·표현(FC)',
  AC: '순응(AC)',
};

/** 형태 전형과 실제 검사 밴드가 다를 때 — 척도별로 드러나는 행동·관계 특성 */
const ACTUAL_EXAM_SNIPPET: Record<EgoScaleId, { deficit: string; normal: string; excess: string }> = {
  CP: {
    deficit: '규칙·책임이 약해 무절제로 보일 수 있음',
    normal: '원칙·책임이 권장에 가까움',
    excess: '비판·통제가 세져 상대가 위축되기 쉬움',
  },
  NP: {
    deficit: '돌봄·격려가 비어 관계가 차갑게 느껴질 수 있음',
    normal: '배려·격려가 권장에 가까움',
    excess: '챙김이 과해 부담을 줄 수 있음',
  },
  A: {
    deficit: '사실·계획으로 정리하기가 약함',
    normal: '이성·판단이 권장에 가까움',
    excess: '머리로 먼저 결론 내어 감정을 놓치기 쉬움',
  },
  FC: {
    deficit: '표현·즐거움이 잘 나오지 않아 닫혀 보일 수 있음',
    normal: '표현과 즐거움이 어느 정도 살아 있음',
    excess: '충동·즉흥이 커져 관계가 흔들리기 쉬움',
  },
  AC: {
    deficit: '협력·경청이 약해 관계가 잘 이어지지 않을 수 있음',
    normal: '순응·협력이 권장에 가까움',
    excess: '눈치보거나 맞추려는 힘이 과해 자기 욕구를 말하기 어려움',
  },
};

function actualExamTraitSnippet(id: EgoScaleId, stage: Plus243Stage): string {
  const copy = ACTUAL_EXAM_SNIPPET[id];
  if (isDeficitStage(stage)) return copy.deficit;
  if (isExcessStage(stage)) return copy.excess;
  return copy.normal;
}

function mismatchPriority(
  hit: (typeof PATTERN44_LIST)[number],
  id: EgoScaleId,
  letters: Record<EgoScaleId, Plus243Letter>,
  stages: Record<EgoScaleId, Plus243Stage>,
  focal: ReturnType<typeof parseBasicPatternFocal>,
): number {
  const exp = hit.levels[id]?.trim();
  if (exp !== 'A' && exp !== 'B' && exp !== 'C') return 0;
  let priority = letterDistance(exp as Plus243Letter, letters[id]);
  if (focal?.id === id) {
    if (focal.kind === 'deficit' && !isDeficitStage(stages[id])) priority = Math.max(priority, 1);
    if (focal.kind === 'excess' && !isExcessStage(stages[id])) priority = Math.max(priority, 1);
  }
  return priority;
}

function collectPatternEnergyMismatches(
  hit: (typeof PATTERN44_LIST)[number],
  letters: Record<EgoScaleId, Plus243Letter>,
  stages: Record<EgoScaleId, Plus243Stage>,
  focal: ReturnType<typeof parseBasicPatternFocal>,
): EgoScaleId[] {
  const ranked = EGO_SCALE_PATTERN_ORDER.map((id) => ({
    id,
    priority: mismatchPriority(hit, id, letters, stages, focal),
  }))
    .filter((x) => x.priority >= 1)
    .sort((a, b) => b.priority - a.priority);
  return ranked.map((x) => x.id);
}

function parseBasicPatternFocal(basicPattern: string): { id: EgoScaleId; kind: 'deficit' | 'excess' } | null {
  const compact = basicPattern.replace(/\s+/g, '');
  const m = compact.match(/^(CP|NP|A|FC|AC)(결핍|과잉)/);
  if (m) return { id: m[1] as EgoScaleId, kind: m[2] === '결핍' ? 'deficit' : 'excess' };
  const spaced = basicPattern.match(/^(CP|NP|A|FC|AC)\s+(결핍|과잉)/);
  if (spaced) return { id: spaced[1] as EgoScaleId, kind: spaced[2] === '결핍' ? 'deficit' : 'excess' };
  return null;
}

/** 형태 설명과 실제 에너지·관계가 어긋날 때 보조 한 줄 */
export function pattern44FormEnergyMismatchLine(
  formDisplayName: string,
  egogram: readonly EgoOkScaleScore[],
  basicPattern = '',
): string | null {
  const hit = findPattern44ByDisplayName(formDisplayName);
  if (!hit || !egogram.length) return null;

  const profile = buildNineStageScaleProfile(egogram);
  const { stages, letters } = profile;

  const expectedLow: EgoScaleId[] = [];
  const expectedHigh: EgoScaleId[] = [];
  for (const id of EGO_SCALE_PATTERN_ORDER) {
    const lv = hit.levels[id]?.trim();
    if (lv === 'C') expectedLow.push(id);
    if (lv === 'A') expectedHigh.push(id);
  }

  const uniformC = uniformBandRequired(hit) === 'C';
  const uniformA = uniformBandRequired(hit) === 'A';
  const actualAllRecommended = EGO_SCALE_PATTERN_ORDER.every((id) =>
    isPlus243RecommendedStage(stages[id]),
  );
  const actualAllDeficit = EGO_SCALE_PATTERN_ORDER.every((id) => isDeficitStage(stages[id]));
  const actualAllExcess = EGO_SCALE_PATTERN_ORDER.every((id) => isExcessStage(stages[id]));

  if (uniformC && actualAllRecommended) {
    return '다만 실제 검사에서는 다섯 자아 에너지가 권장에 가까워, 위 형태 설명만큼 전반적으로 막히거나 부족하지 않을 수 있습니다.';
  }
  if (uniformA && actualAllDeficit) {
    return '다만 실제 검사에서는 다섯 자아가 전반적으로 부족해, 비판·통제나 과한 돌봄처럼 형태 설명의 높은 면이 그대로 드러나기 어려울 수 있습니다.';
  }

  const focal = parseBasicPatternFocal(basicPattern);
  const mismatchedIds = collectPatternEnergyMismatches(hit, letters, stages, focal);

  const minStage = Math.min(...EGO_SCALE_PATTERN_ORDER.map((id) => stages[id]));
  const lowestIds = EGO_SCALE_PATTERN_ORDER.filter((id) => stages[id] === minStage);
  if (
    expectedLow.length === 1 &&
    lowestIds.length === 1 &&
    !expectedLow.includes(lowestIds[0]!) &&
    minStage <= 4 &&
    mismatchedIds.length <= 1
  ) {
    const lowId = lowestIds[0]!;
    return `다만 실제 검사에서는 ${SCALE_INLINE[lowId]}이 가장 낮아 ${actualExamTraitSnippet(lowId, stages[lowId])}, 형태 이름이 강조하는 ${SCALE_INLINE[expectedLow[0]!]} 전형과는 결이 다를 수 있습니다.`;
  }

  const spread = Math.max(...EGO_SCALE_PATTERN_ORDER.map((id) => stages[id])) - minStage;
  if (uniformC && actualAllDeficit && spread <= 2) {
    return null;
  }

  if (!mismatchedIds.length) return null;

  const clauses = mismatchedIds.slice(0, 3).map((id) => {
    return `${SCALE_INLINE[id]}은 ${actualExamTraitSnippet(id, stages[id])}`;
  });

  return `다만 실제 검사에서는 ${clauses.join(', ')} 등으로, 위 형태 특징과 다른 면이 함께 보일 수 있습니다.`;
}

/** 종합 해석 — 형태 기본 특성 한 문단 */
export function pattern44FormTraitBriefLines(formDisplayName: string): string[] {
  const line = pattern44FormTraitNarrativeLine(formDisplayName);
  return line ? [line] : [];
}

const SCALE_GARLAND: Record<EgoScaleId, string> = {
  CP: 'CP 책임·원칙',
  NP: 'NP 돌봄·배려',
  A: 'A 이성·판단',
  FC: 'FC 감정·표현',
  AC: 'AC 순응·협조',
};

const STYLE_TAGS_BY_FORM = new Map(
  (patternStyleTagsSource.patterns as { name: string; styleTags?: string[] }[]).map((p) => [
    formatPattern44DisplayName(p.name),
    p.styleTags ?? [],
  ]),
);

function patternTraitLevelGroups(pattern: (typeof PATTERN44_LIST)[number]): {
  high: EgoScaleId[];
  low: EgoScaleId[];
} {
  const high: EgoScaleId[] = [];
  const low: EgoScaleId[] = [];
  const domParts = new Set(
    (pattern.dominant ?? '')
      .split(/[,·]/)
      .map((s) => s.trim())
      .filter(Boolean),
  );
  for (const id of EGO_SCALE_PATTERN_ORDER) {
    const lv = pattern.levels[id]?.trim() ?? '';
    if (lv === 'C') low.push(id);
    else if (lv === 'A' || lv === '>all') high.push(id);
    else if (domParts.has(id) && !low.includes(id)) high.push(id);
  }
  if (!low.length) {
    const cmp = (pattern as { comparison?: string }).comparison ?? '';
    if (/> ?FC/.test(cmp) || cmp.includes(') > FC')) low.push('FC');
    if (/> ?CP/.test(cmp)) low.push('CP');
    if (/> ?NP/.test(cmp)) low.push('NP');
    if (/> ?A/.test(cmp) || cmp.includes('> A')) low.push('A');
    if (/> ?AC/.test(cmp)) low.push('AC');
  }
  const uniq = <T extends string>(arr: T[]) => Array.from(new Set(arr));
  return { high: uniq(high), low: uniq(low) };
}

function joinGarland(ids: EgoScaleId[]): string {
  return ids.map((id) => SCALE_GARLAND[id]).join(', ');
}

function styleTagPhrase(formDisplayName: string, focusIds: EgoScaleId[]): string {
  const tags = STYLE_TAGS_BY_FORM.get(formDisplayName) ?? [];
  if (!tags.length) return '';
  const picked = tags.slice(0, 4).join('·');
  if (!focusIds.length) return picked;
  const anchor = focusIds[0]!;
  return `${SCALE_GARLAND[anchor]} 쪽 ${picked}`;
}

/** @deprecated pattern44FormTraitNarrativeLine 사용 */
export function pattern44FormTraitGarlandLines(formDisplayName: string): string[] {
  const narrative = pattern44FormTraitNarrativeLine(formDisplayName);
  if (narrative) return [narrative];
  const hit = findPattern44ByDisplayName(formDisplayName);
  if (!hit) return [];

  const { high, low } = patternTraitLevelGroups(hit);
  const lines: string[] = [];
  const summary = hit.summary ? softenPattern44SummaryClause(hit.summary).replace(/\.$/, '') : '';

  if (high.length && low.length) {
    lines.push(
      `「${formDisplayName}」은 ${joinGarland(high)} 쪽이 살아 있고, ${joinGarland(low)} 쪽이 막혀 보이기 쉬운 형입니다.`,
    );
  } else if (high.length) {
    lines.push(`「${formDisplayName}」은 ${joinGarland(high)} 쪽이 앞서는 형입니다.`);
  } else if (low.length) {
    lines.push(`「${formDisplayName}」은 ${joinGarland(low)} 쪽이 부족하거나 막힌 형입니다.`);
  } else {
    lines.push(`「${formDisplayName}」은 이름이 가리키는 자아 결이 두드러지는 형입니다.`);
  }

  const tagLine = styleTagPhrase(formDisplayName, low.length ? low : high);
  if (tagLine) {
    lines.push(`특징적으로 ${tagLine}한 면이 읽힙니다.`);
  }

  if (summary) {
    const tail =
      summary.length > 88
        ? summary.includes(',')
          ? summary.split(/,\s*/).slice(-1)[0]!
          : summary.slice(-88)
        : summary;
    const cleaned = tail.replace(/\.$/, '').trim();
    if (cleaned && !lines.some((l) => l.includes(cleaned.slice(0, 20)))) {
      lines.push(`${cleaned}.`);
    }
  }

  return lines.slice(0, 3);
}

const LETTER_ORDER: Record<Plus243Letter, number> = { C: 0, B: 1, A: 2 };

function idealStageForLetter(letter: Plus243Letter): Plus243Stage {
  if (letter === 'A') return 8;
  if (letter === 'B') return 5;
  return 2;
}

function letterDistance(a: Plus243Letter, b: Plus243Letter): number {
  return Math.abs(LETTER_ORDER[a] - LETTER_ORDER[b]);
}

export function buildNineStageScaleProfile(egogram: readonly EgoOkScaleScore[]): NineStageScaleProfile {
  const letters = {} as Record<EgoScaleId, Plus243Letter>;
  const stages = {} as Record<EgoScaleId, Plus243Stage>;
  const labels = {} as Record<EgoScaleId, string>;
  for (const id of EGO_SCALE_PATTERN_ORDER) {
    const raw = egogram.find((s) => s.id === id)?.raw ?? 0;
    const tier = rawScoreToPlus243Tier(raw);
    letters[id] = tier.letter;
    stages[id] = tier.stage;
    labels[id] = formatPlus243PatternLabel(tier);
  }
  return { letters, stages, labels };
}

/** CP→AC 순 243+ 라벨 — 예: B+·B+·B·C+·B */
export function formatEgogramPlus243LabelChain(egogram: readonly EgoOkScaleScore[]): string {
  const { labels } = buildNineStageScaleProfile(egogram);
  return EGO_SCALE_PATTERN_ORDER.map((id) => labels[id]).join('·');
}

/** @deprecated 리포트·한줄 요약에서 사용하지 않음 */
export function fallbackPatternProfileDescriptor(egogram: readonly EgoOkScaleScore[]): string {
  return `${formatEgogramPlus243LabelChain(egogram)}에 해당`;
}

/** 243 패턴 뱅크용 5글자 A/B/C (9단계 tier.letter) */
export function patternCodeFromNineStageLetters(egogram: readonly EgoOkScaleScore[]): string {
  const { letters } = buildNineStageScaleProfile(egogram);
  return EGO_SCALE_PATTERN_ORDER.map((id) => letters[id]).join('');
}

function isTopStage(id: EgoScaleId, stages: Record<EgoScaleId, Plus243Stage>): boolean {
  const stage = stages[id];
  return EGO_SCALE_PATTERN_ORDER.every((other) => other === id || stages[other] <= stage);
}

function isBottomStage(id: EgoScaleId, stages: Record<EgoScaleId, Plus243Stage>): boolean {
  const stage = stages[id];
  return EGO_SCALE_PATTERN_ORDER.every((other) => other === id || stages[other] >= stage);
}

/** 44형 이름 앞부분만 — 예: `중용형 / (올B형)` → `중용형` */
export function primaryPattern44Title(fullName: string): string {
  const trimmed = fullName.trim();
  const slash = trimmed.indexOf(' / (');
  return (slash >= 0 ? trimmed.slice(0, slash) : trimmed).trim();
}

/** 한줄·리포트 표기 — 부제 괄호 제거(올B 등 미충족 시에도 올 언급 없음) */
export function formatPattern44DisplayName(
  fullName: string,
  _egogram?: readonly EgoOkScaleScore[],
): string {
  return sanitizeEgoOkPatternCopy(primaryPattern44Title(fullName));
}

/** 올A/올B/올C·중용형 등 5척도 동일 밴드 — C+ 한 척도만 있어도 올B 아님 */
function uniformBandRequired(pattern: (typeof PATTERN44_LIST)[number]): Plus243Letter | null {
  const dom = pattern.dominant?.trim();
  if (dom !== 'ALL') return null;
  const letters = EGO_SCALE_PATTERN_ORDER.map((id) => pattern.levels[id]?.trim()).filter(Boolean);
  if (letters.length !== 5) return null;
  const first = letters[0];
  if (first !== 'A' && first !== 'B' && first !== 'C') return null;
  if (!letters.every((l) => l === first)) return null;
  return first as Plus243Letter;
}

function failsUniformBand(
  pattern: (typeof PATTERN44_LIST)[number],
  profile: NineStageScaleProfile,
): boolean {
  const required = uniformBandRequired(pattern);
  if (!required) return false;
  return EGO_SCALE_PATTERN_ORDER.some((id) => profile.letters[id] !== required);
}

function scorePattern44Entry(
  pattern: (typeof PATTERN44_LIST)[number],
  profile: NineStageScaleProfile,
): number {
  if (failsUniformBand(pattern, profile)) return Number.NEGATIVE_INFINITY;

  let score = 0;
  const { letters, stages } = profile;

  for (const id of EGO_SCALE_PATTERN_ORDER) {
    const expected = pattern.levels[id]?.trim() ?? '';
    if (!expected) continue;

    if (expected === '>all') {
      score += isTopStage(id, stages) ? 12 : -4;
      continue;
    }

    if (expected === 'A' || expected === 'B' || expected === 'C') {
      const exp = expected as Plus243Letter;
      const actual = letters[id];
      if (actual === exp) {
        score += 16;
        const ideal = idealStageForLetter(exp);
        score -= Math.abs(stages[id] - ideal) * 0.45;
      } else if (letterDistance(actual, exp) === 1) {
        score += 2;
        score -= 6;
      } else {
        score -= 22;
      }
    }
  }

  const dom = pattern.dominant?.trim() ?? '';
  if (dom === 'ALL') {
    const vals = EGO_SCALE_PATTERN_ORDER.map((id) => stages[id]);
    const spread = Math.max(...vals) - Math.min(...vals);
    const letterSpread =
      Math.max(...EGO_SCALE_PATTERN_ORDER.map((id) => LETTER_ORDER[letters[id]])) -
      Math.min(...EGO_SCALE_PATTERN_ORDER.map((id) => LETTER_ORDER[letters[id]]));
    score += spread <= 1 && letterSpread === 0 ? 10 : spread <= 2 && letterSpread <= 1 ? 2 : -spread * 2;
    if (letterSpread > 0) score -= 15 * letterSpread;
  } else if (dom) {
    for (const part of dom.split(/[,·]/)) {
      const id = part.trim() as EgoScaleId;
      if (!EGO_SCALE_PATTERN_ORDER.includes(id)) continue;
      if (isTopStage(id, stages)) score += 4;
      else score -= 2;
    }
  }

  const letterSpread =
    Math.max(...EGO_SCALE_PATTERN_ORDER.map((id) => LETTER_ORDER[letters[id]])) -
    Math.min(...EGO_SCALE_PATTERN_ORDER.map((id) => LETTER_ORDER[letters[id]]));
  if (dom === 'ALL' && letterSpread > 0) score -= 24;

  if (isBottomStage('FC', stages)) {
    const fcExpected = pattern.levels.FC?.trim();
    if (fcExpected === 'C') score += 12;
    const cmp = (pattern as { comparison?: string }).comparison ?? '';
    if (/> ?FC/.test(cmp) || cmp.includes(') > FC')) score += 8;
    if (pattern.dominant === 'FC' || pattern.name.includes('FC주도')) score -= 20;
    if (fcExpected === 'A') score -= 16;
  }

  if (isTopStage('NP', stages) && pattern.dominant?.includes('NP')) {
    const npExpected = pattern.levels.NP?.trim();
    if (npExpected === 'A' || npExpected === 'A+') score += 6;
    else if (npExpected === 'B' && letterDistance(letters.NP, 'A') === 1) score += 3;
  }

  return score;
}

const PATTERN44_MIN_MARGIN_SCORE = 42;
const PATTERN44_MIN_WIN_MARGIN = 8;

export function matchBestPattern44(egogram: readonly EgoOkScaleScore[]): Pattern44MatchResult {
  const profile = buildNineStageScaleProfile(egogram);
  const ranked: { name: string; score: number }[] = [];
  for (const pattern of PATTERN44_LIST) {
    const s = scorePattern44Entry(pattern, profile);
    if (Number.isFinite(s)) ranked.push({ name: pattern.name, score: s });
  }
  ranked.sort((a, b) => b.score - a.score);
  const best = ranked[0];
  const secondScore = ranked[1]?.score ?? Number.NEGATIVE_INFINITY;
  const bestScore = best?.score ?? Number.NEGATIVE_INFINITY;
  const bestName = best?.name ?? '';
  const margin = bestScore - secondScore;
  const confident =
    bestScore >= PATTERN44_MIN_CONFIDENT_SCORE ||
    (bestScore >= PATTERN44_MIN_MARGIN_SCORE && margin >= PATTERN44_MIN_WIN_MARGIN);
  const name =
    bestScore > 0 && (confident || bestScore >= PATTERN44_MIN_MARGIN_SCORE) ? bestName : '';
  return {
    name,
    score: bestScore,
    confident,
  };
}

/** @deprecated matchBestPattern44 사용 */
export function matchBestPattern44Name(egogram: readonly EgoOkScaleScore[]): string {
  return matchBestPattern44(egogram).name;
}

/** 리포트 basicPattern: 44형(표시명) → 243 뱅크(표시 정제) — `…에 해당` 체인 없음 */
export function resolveReportBasicPatternName(
  egogram: readonly EgoOkScaleScore[],
  bankBasicPattern: string,
): string {
  const matched = matchBestPattern44(egogram);
  if (matched.name) return formatPattern44DisplayName(matched.name, egogram);
  const bank = bankBasicPattern.trim();
  if (bank) return formatPattern44DisplayName(bank, egogram);
  return '';
}