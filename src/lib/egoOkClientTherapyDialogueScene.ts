import type { ClientTherapyExampleItem } from '@/lib/egoOkSelfHelpTherapyRecommended';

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

function clipDialogueSpeakable(text: string, max = 140): string {
  const t = text.replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  return `${t.slice(0, max - 1)}…`;
}

/** 통합 실천 주제(playbook)의 설명·단계로 상담·실천 사례 3종 */
export function buildDialogueScenesFromPlaybookTopic(example: ClientTherapyExampleItem): string[] {
  const topic = example.title;
  const { purpose, steps } = example.playbook;
  const stepAt = (i: number) => clipDialogueSpeakable(steps[Math.min(i, Math.max(0, steps.length - 1))] ?? purpose);
  const topicShort = clipDialogueSpeakable(topic, 42);

  return [
    dialogueScene('상담실·주제 안내', [
      {
        role: '상담사',
        text: clipDialogueSpeakable(`실천 주제 「${topicShort}」입니다. ${purpose}`),
      },
      { role: '상담사', text: stepAt(0) },
      { role: '내담자', text: '이번 주에 써 볼 상황을 하나만 정해 볼게요.' },
    ]),
    dialogueScene('일상·실천', [
      { role: '나레이션', text: `「${topicShort}」 과제를 일상에서 시도하는 장면입니다.` },
      { role: '내담자', text: stepAt(1) },
      { role: '내담자', text: stepAt(2) },
      { role: '상대자', text: '알겠어요. 천천히 해도 괜찮아요.' },
    ]),
    dialogueScene('다음 면담·복기', [
      { role: '상담사', text: `지난주 「${topicShort}」 과제, 어떻게 되셨어요?` },
      { role: '내담자', text: stepAt(steps.length > 3 ? 3 : steps.length - 1) },
      { role: '상담사', text: '적어 주신 내용을 바탕으로, 다음에 바꿀 한 가지만 정해 봅시다.' },
    ]),
  ];
}