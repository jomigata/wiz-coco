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

const LINE_TEXT_SIMILARITY_MIN = 0.9;

function collapseWhitespace(s: string): string {
  return s.replace(/\s+/g, ' ').trim();
}

/** 장면 유사도 비교용 — 따옴표·공백·기호만 정규화 */
export function normalizeDialogueLineForCompare(text: string): string {
  return collapseWhitespace(text)
    .replace(/[「」『』""'…]/g, '')
    .replace(/[○◯]/g, 'O')
    .replace(/\s/g, '');
}

const LEVENSHTEIN_MAX_CHARS = 320;

function levenshteinRatio(a: string, b: string): number {
  if (a === b) return 1;
  if (a.length > LEVENSHTEIN_MAX_CHARS) a = a.slice(0, LEVENSHTEIN_MAX_CHARS);
  if (b.length > LEVENSHTEIN_MAX_CHARS) b = b.slice(0, LEVENSHTEIN_MAX_CHARS);
  if (a.length === 0 || b.length === 0) return 0;
  const rows = a.length + 1;
  const cols = b.length + 1;
  const dp = new Array(cols).fill(0);
  for (let j = 0; j < cols; j++) dp[j] = j;
  for (let i = 1; i < rows; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j < cols; j++) {
      const tmp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = tmp;
    }
  }
  const dist = dp[cols - 1];
  return 1 - dist / Math.max(a.length, b.length);
}

function dialogueLinesSimilar(
  a: Array<{ role: ClientTherapyDialogueRole; text: string }>,
  b: Array<{ role: ClientTherapyDialogueRole; text: string }>,
): boolean {
  if (a.length !== b.length) return false;
  if (a.length === 0) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i].role !== b[i].role) return false;
    const ta = normalizeDialogueLineForCompare(a[i].text);
    const tb = normalizeDialogueLineForCompare(b[i].text);
    if (ta === tb) continue;
    if (levenshteinRatio(ta, tb) < LINE_TEXT_SIMILARITY_MIN) return false;
  }
  return true;
}

/** 형태·내용이 유사한 상담·실천 장면인지 */
export function areDialogueScenesSimilar(rawA: string, rawB: string): boolean {
  if (collapseWhitespace(rawA) === collapseWhitespace(rawB)) return true;
  const pa = parseDialogueScene(rawA);
  const pb = parseDialogueScene(rawB);
  return dialogueLinesSimilar(pa.lines, pb.lines);
}

/** 순서 유지하며 유사 장면은 첫 번째만 남김 */
export function dedupeDialogueScenes(scenes: string[]): string[] {
  const kept: string[] = [];
  for (const scene of scenes) {
    const t = scene.trim();
    if (!t) continue;
    if (kept.some((prev) => areDialogueScenesSimilar(prev, t))) continue;
    kept.push(scene);
  }
  return kept;
}

export type ClientTherapyDialogueSceneGroup = { term: string; scenes: string[] };

/** 용어 그룹 간까지 포함해 유사 장면 중복 제거 */
export function dedupeClientTherapyDialogueSceneGroups(
  groups: ClientTherapyDialogueSceneGroup[],
): ClientTherapyDialogueSceneGroup[] {
  const seen: string[] = [];
  return groups
    .map((g) => ({
      term: g.term,
      scenes: g.scenes.filter((scene) => {
        const t = scene.trim();
        if (!t) return false;
        if (seen.some((prev) => areDialogueScenesSimilar(prev, t))) return false;
        seen.push(scene);
        return true;
      }),
    }))
    .filter((g) => g.scenes.length > 0);
}