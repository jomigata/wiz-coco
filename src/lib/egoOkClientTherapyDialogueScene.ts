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

function normalizeDialogueLineText(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

/** 맥락(【】)은 제외 — 역할·대사 본문으로 동일 장면 판별 */
export function dialogueSceneDedupeKey(scene: string): string {
  const { lines } = parseDialogueScene(scene);
  if (lines.length === 0) return scene.trim().replace(/\s+/g, ' ');
  return lines
    .map((l) => `${l.role}:${normalizeDialogueLineText(l.text)}`)
    .join('\n');
}

function dialogueSceneLineSet(scene: string): Set<string> {
  return new Set(
    parseDialogueScene(scene).lines.map(
      (l) => `${l.role}:${normalizeDialogueLineText(l.text)}`,
    ),
  );
}

/** 동일 장면 또는 대사 줄이 대부분 겹치면 유사로 본다 */
export function isSimilarDialogueScene(a: string, b: string): boolean {
  if (dialogueSceneDedupeKey(a) === dialogueSceneDedupeKey(b)) return true;
  const setA = dialogueSceneLineSet(a);
  const setB = dialogueSceneLineSet(b);
  if (setA.size === 0 || setB.size === 0) return false;
  let overlap = 0;
  for (const line of setA) {
    if (setB.has(line)) overlap += 1;
  }
  const union = setA.size + setB.size - overlap;
  return union > 0 && overlap / union >= 0.85;
}

/** 앞에서부터 유지 — 이후 동일·유사 장면 제외 */
export function dedupeDialogueScenesPreserveOrder(scenes: string[]): string[] {
  const out: string[] = [];
  for (const scene of scenes) {
    if (out.some((kept) => isSimilarDialogueScene(kept, scene))) continue;
    out.push(scene);
  }
  return out;
}

/** 장면 【맥락】을 상담·직장·가정 등으로 묶어 서로 다른 사례를 고른다 */
function broadSceneContextBucket(contextLabel?: string): string {
  if (!contextLabel) return '기타';
  if (/상담|면담/.test(contextLabel)) return '상담';
  if (/직장|회의|출근|야근|동료|발표|온라인/.test(contextLabel)) return '직장';
  if (/가정|가족|아이|저녁|설거지|배우자/.test(contextLabel)) return '가정';
  if (/집|혼자|카페|잠|출근길/.test(contextLabel)) return '혼자';
  return '기타';
}

/** 주제당 보여 줄 서로 다른 장면 수 */
export const CLIENT_THERAPY_SCENES_PER_TOPIC = 3;

export function pickDiverseDialogueScenes(
  scenes: string[],
  limit = CLIENT_THERAPY_SCENES_PER_TOPIC,
): string[] {
  const unique = dedupeDialogueScenesPreserveOrder(scenes);
  if (unique.length <= limit) return unique;

  const picked: string[] = [];
  const usedBuckets = new Set<string>();

  for (const scene of unique) {
    if (picked.length >= limit) break;
    const bucket = broadSceneContextBucket(parseDialogueScene(scene).contextLabel);
    if (usedBuckets.has(bucket)) continue;
    picked.push(scene);
    usedBuckets.add(bucket);
  }

  for (const scene of unique) {
    if (picked.length >= limit) break;
    if (picked.some((p) => isSimilarDialogueScene(p, scene))) continue;
    picked.push(scene);
  }

  return picked.slice(0, limit);
}