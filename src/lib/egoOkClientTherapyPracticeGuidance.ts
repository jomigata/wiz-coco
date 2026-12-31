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

function isRedundantChunk(candidate: string, kept: string): boolean {
  const c = normalizeForCompare(candidate);
  const k = normalizeForCompare(kept);
  if (!c || !k) return false;
  if (c === k) return true;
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

function advicePriorityScore(chunk: string): number {
  let score = 0;
  if (/부담|작은 행동|한 번|메모|상담|면담/.test(chunk)) score += 3;
  if (/치료는|연습이|맞습니다|좋아요|도움이/.test(chunk)) score += 2;
  if (/혼자|일상|관계/.test(chunk)) score += 1;
  if (isPracticeMetaIntroChunk(chunk)) score -= 10;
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

/** 펼침 UI 「실천 안내」— 목표 1줄 + 추가 조언 2줄 */
export function mergeClientTherapyPracticeGuidanceLines(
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

  const goal = extractPracticeGoal(playbook, merged);
  const adviceCandidates = merged
    .filter((c) => c !== goal && (!goal || !isRedundantChunk(c, goal)))
    .filter((c) => !isPracticeMetaIntroChunk(c))
    .sort((a, b) => advicePriorityScore(b) - advicePriorityScore(a));

  const advice: string[] = [];
  for (const chunk of adviceCandidates) {
    if (advice.length >= 2) break;
    if (advice.some((a) => isRedundantChunk(a, chunk))) continue;
    advice.push(ensureSentenceEnd(chunk));
  }

  if (goal) {
    return [goal, ...advice].slice(0, 3);
  }

  return advice.slice(0, 3);
}