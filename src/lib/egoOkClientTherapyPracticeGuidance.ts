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

/** 펼침 UI 「실천 안내」— 주제 요약·쉽게 이해하기·purpose 중복 제거 후 한 블록 */
export function mergeClientTherapyPracticeGuidance(
  playbook: Pick<ClientTherapyPlaybook, 'topicSummary' | 'topicDetail' | 'purpose'>,
): string {
  const order = [playbook.topicSummary, playbook.topicDetail, playbook.purpose];
  const merged: string[] = [];

  for (const block of order) {
    for (const chunk of splitGuidanceChunks(block)) {
      if (merged.some((kept) => isRedundantChunk(chunk, kept))) continue;
      merged.push(chunk);
    }
  }

  return merged.join('\n\n');
}