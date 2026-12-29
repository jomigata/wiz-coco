export type ClientTherapyDialogueRole = '상담사' | '내담자' | '상대자' | '나레이션';

const DIALOGUE_LINE = /^(상담사|내담자|상대자|나레이션):\s*(.+)$/;

/** 팝업 「상담·실천 장면」 — 【맥락】+ 역할: 대사 줄바꿈 */
export function dialogueScene(
  context: string,
  lines: Array<{ role: ClientTherapyDialogueRole; text: string }>,
): string {
  return `【${context}】\n${lines.map((l) => `${l.role}: ${l.text}`).join('\n')}`;
}

export function parseDialogueScene(raw: string): {
  contextLabel?: string;
  lines: Array<{ role: ClientTherapyDialogueRole; text: string }>;
} {
  const t = raw.trim();
  const contextMatch = t.match(/^【([^】]+)】\s*\n?([\s\S]*)$/);
  const body = (contextMatch ? contextMatch[2] : t).trim();
  const contextLabel = contextMatch?.[1];
  const lines: Array<{ role: ClientTherapyDialogueRole; text: string }> = [];

  for (const line of body.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const m = trimmed.match(DIALOGUE_LINE);
    if (m) {
      lines.push({ role: m[1] as ClientTherapyDialogueRole, text: m[2] });
    } else if (lines.length > 0) {
      lines[lines.length - 1].text += ` ${trimmed}`;
    }
  }

  return { contextLabel, lines };
}