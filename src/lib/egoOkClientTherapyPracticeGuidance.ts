import type { ClientTherapyPlaybook } from '@/lib/egoOkSelfHelpTherapyRecommended';

function normalizeForCompare(text: string): string {
  return text
    .replace(/\s+/g, '')
    .replace(/[「」『』"'`]/g, '')
    .replace(/[.。,、!?？]/g, '')
    .toLowerCase();
}

function splitGuidanceChunks(text: string): string[] {
  const trimmed = text.trim();
  if (!trimmed) return [];
  const paragraphs = trimmed.split(/\n+/).map((p) => p.trim()).filter(Boolean);
  const chunks: string[] = [];
  for (const para of paragraphs) {
    const sentences = para.split(/(?<=[.!?。])\s+/).map((s) => s.trim()).filter(Boolean);
    if (sentences.length <= 1) {
      chunks.push(para);
    } else {
      chunks.push(...sentences);
    }
  }
  return chunks;
}

function guidanceWords(text: string): string[] {
  return text
    .replace(/[^0-9A-Za-z\u3131-\u318E\uAC00-\uD7A3]+/g, ' ')
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 2);
}

function isWordOverlapRedundant(candidate: string, kept: string): boolean {
  const wa = guidanceWords(candidate);
  const wb = guidanceWords(kept);
  if (wa.length < 4 || wb.length < 4) return false;
  const shorter = wa.length <= wb.length ? wa : wb;
  const longer = wa.length > wb.length ? wa : wb;
  const set = new Set(longer);
  let hit = 0;
  for (const w of shorter) {
    if (set.has(w)) hit += 1;
  }
  return hit / shorter.length >= 0.65;
}

function isRedundantChunk(candidate: string, kept: string): boolean {
  const c = normalizeForCompare(candidate);
  const k = normalizeForCompare(kept);
  if (!c || !k) return false;
  if (c === k) return true;
  const bucketA = guidanceSemanticBucket(candidate);
  const bucketB = guidanceSemanticBucket(kept);
  if (bucketA && bucketB && bucketA === bucketB) return true;
  if (isWordOverlapRedundant(candidate, kept)) return true;
  const prefixLen = Math.min(28, c.length, k.length);
  if (prefixLen >= 16 && c.slice(0, prefixLen) === k.slice(0, prefixLen)) return true;
  const minLen = Math.min(c.length, k.length);
  if (minLen < 12) return false;
  if (c.includes(k) || k.includes(c)) return true;
  const shorter = c.length <= k.length ? c : k;
  const longer = c.length > k.length ? c : k;
  let hit = 0;
  const window = 8;
  for (let i = 0; i <= shorter.length - window; i += window) {
    if (longer.includes(shorter.slice(i, i + window))) hit += 1;
  }
  const windows = Math.max(1, Math.floor(shorter.length / window));
  return hit / windows >= 0.75;
}

function ensureSentenceEnd(text: string): string {
  const t = text.trim();
  if (!t) return t;
  return /[.。!?]$/.test(t) ? t : `${t}.`;
}

function isPracticeMetaIntroChunk(chunk: string): boolean {
  return (
    /검사에서 안내한/.test(chunk) ||
    /이번 주 「.+」/.test(chunk) ||
    /일상 한 장면/.test(chunk) ||
    /짧은 연습이에요/.test(chunk) ||
    /정한 날에 한 번만 시도/.test(chunk) ||
    /딱 한 번 일상에 옮겨/.test(chunk) ||
    (/주제예요$/.test(chunk) && chunk.length < 80)
  );
}

function guidanceSemanticBucket(text: string): string | undefined {
  const t = normalizeForCompare(text);
  if (/목표는/.test(t)) return undefined;
  if (/일상|관계/.test(t) && /감|느껴|연결/.test(t)) return 'daily-link';
  if (/상담|면담/.test(t) && /정한|치료|느껴|감을잡/.test(t)) return 'counsel-bridge';
  if (/시도하면|시도해보면|한번시도|한 번 시도|해봤다|해 봤/.test(t)) return 'try-once-bridge';
  if (/상대반응|내기분|알아차릴/.test(t)) return 'observe';
  return undefined;
}

function isGenericCounselBridgeChunk(chunk: string): boolean {
  return (
    /이 과제는.+자율치료와 맞물립니다/.test(chunk) ||
    /한 번 시도해 보면 상담에서 정한/.test(chunk) ||
    /감을 잡기 쉬워/.test(chunk)
  );
}

function isGenericExpectedEffectTemplate(chunk: string): boolean {
  return (
    /을 시도하면.+쪽 변화가 일상 장면과 연결/.test(chunk) ||
    /을 시도하면.+변화가 일상/.test(chunk) ||
    /자율치료를 이어가게 합니다/.test(chunk) ||
    (/시도하면/.test(chunk) && /일상/.test(chunk) && /감/.test(chunk))
  );
}

function advicePriorityScore(chunk: string): number {
  let score = 0;
  if (/부담|작은 행동|메모/.test(chunk)) score += 4;
  if (/치료는|연습이|맞습니다|좋아요|도움이/.test(chunk)) score += 2;
  if (/혼자|확인|질문|경청|말/.test(chunk)) score += 1;
  if (isPracticeMetaIntroChunk(chunk)) score -= 10;
  if (isGenericCounselBridgeChunk(chunk)) score -= 12;
  if (isGenericExpectedEffectTemplate(chunk)) score -= 12;
  return score;
}

function extractPracticeGoal(
  playbook: Pick<ClientTherapyPlaybook, 'topicSummary' | 'topicDetail' | 'purpose' | 'egoTherapyImpact'>,
  merged: string[],
): string | undefined {
  const goalChunk = merged.find((c) => /목표는/.test(c));
  if (goalChunk) return ensureSentenceEnd(goalChunk);

  for (const src of [playbook.topicDetail, playbook.egoTherapyImpact]) {
    const m = src.match(/목표는\s*[^.!?。]+[.!?。]?/);
    if (m?.[0]) return ensureSentenceEnd(m[0]);
  }

  const detailLead = splitGuidanceChunks(playbook.topicDetail)[0];
  if (detailLead && /치료|연습|목표/.test(detailLead)) {
    return ensureSentenceEnd(detailLead);
  }

  const summaryLead = splitGuidanceChunks(playbook.topicSummary)[0];
  if (summaryLead) return ensureSentenceEnd(summaryLead);

  return undefined;
}

export const CLIENT_THERAPY_GUIDANCE_LINES_PER_BLOCK = 3;

function mergePlaybookGuidanceChunks(
  playbook: Pick<ClientTherapyPlaybook, 'topicSummary' | 'topicDetail' | 'purpose' | 'egoTherapyImpact'>,
): string[] {
  const order = [
    playbook.topicDetail,
    playbook.topicSummary,
    playbook.purpose,
    playbook.egoTherapyImpact,
  ];
  const merged: string[] = [];

  for (const block of order) {
    for (const chunk of splitGuidanceChunks(block)) {
      if (merged.some((kept) => isRedundantChunk(chunk, kept))) continue;
      merged.push(chunk);
    }
  }

  return merged;
}

function pushUniqueLine(
  target: string[],
  usedKeys: string[],
  raw: string,
  limit: number,
): void {
  if (target.length >= limit) return;
  const line = ensureSentenceEnd(raw);
  if (usedKeys.some((u) => isRedundantChunk(u, line))) return;
  if (target.some((t) => isRedundantChunk(t, line))) return;
  target.push(line);
  usedKeys.push(line);
}

/** 실천 안내·예상 자아 변화 — 블록당 최대 3줄, 블록 간 중복은 한 번만 */
export function buildClientTherapyGuidanceDisplayLines(
  playbook: Pick<
    ClientTherapyPlaybook,
    | 'topicSummary'
    | 'topicDetail'
    | 'purpose'
    | 'egoTherapyImpact'
    | 'whySelfHelp'
    | 'expectedEffects'
  >,
): { practiceLines: string[]; expectedEffectLines: string[] } {
  const limit = CLIENT_THERAPY_GUIDANCE_LINES_PER_BLOCK;
  const merged = mergePlaybookGuidanceChunks(playbook);
  const goal = extractPracticeGoal(playbook, merged);
  const adviceCandidates = merged
    .filter((c) => c !== goal && (!goal || !isRedundantChunk(c, goal)))
    .filter((c) => !isPracticeMetaIntroChunk(c))
    .filter((c) => !isGenericCounselBridgeChunk(c))
    .sort((a, b) => advicePriorityScore(b) - advicePriorityScore(a));

  const used: string[] = [];
  const practiceLines: string[] = [];

  if (goal) pushUniqueLine(practiceLines, used, goal, limit);

  for (const chunk of adviceCandidates) {
    if (practiceLines.length >= limit) break;
    pushUniqueLine(practiceLines, used, chunk, limit);
  }

  if (practiceLines.length < limit) {
    for (const chunk of merged) {
      if (practiceLines.length >= limit) break;
      if (isPracticeMetaIntroChunk(chunk)) continue;
      if (isGenericCounselBridgeChunk(chunk)) continue;
      pushUniqueLine(practiceLines, used, chunk, limit);
    }
  }

  const expectedPool = [
    ...playbook.expectedEffects,
    ...splitGuidanceChunks(playbook.whySelfHelp),
    ...splitGuidanceChunks(playbook.topicDetail),
    ...splitGuidanceChunks(playbook.topicSummary),
  ].filter((c) => !isGenericExpectedEffectTemplate(c));

  const expectedEffectLines: string[] = [];
  for (const effect of expectedPool) {
    if (expectedEffectLines.length >= limit) break;
    if (isGenericCounselBridgeChunk(effect)) continue;
    pushUniqueLine(expectedEffectLines, used, effect, limit);
  }

  return { practiceLines, expectedEffectLines };
}

/** @deprecated use buildClientTherapyGuidanceDisplayLines */
export function mergeClientTherapyPracticeGuidanceLines(
  playbook: Pick<ClientTherapyPlaybook, 'topicSummary' | 'topicDetail' | 'purpose' | 'egoTherapyImpact'>,
): string[] {
  return buildClientTherapyGuidanceDisplayLines({
    ...playbook,
    whySelfHelp: '',
    expectedEffects: [],
  }).practiceLines;
}