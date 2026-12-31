import type {
  ClientTherapyExampleItem,
  ClientTherapyPlaybook,
} from '@/lib/egoOkSelfHelpTherapyRecommended';
import type {
  ClientTherapyPracticalScenario,
  ClientTherapyScenarioMode,
} from '@/lib/egoOkClientTherapyPracticalScenarios';
import type { InnerMindAnalysisRow } from '@/lib/egoOkInnerMind';
import type { EgogramPolarityRow } from '@/lib/egoOkEgogramPolarity';
import { buildPolarityDailySceneScript } from '@/lib/egoOkPolaritySelfHelpScenarios';
import { resolvePolarityAlternativeDialogueLine } from '@/lib/egoOkPolaritySelfHelpCopy';
import {
  displayScenarioSpeakerLabel,
  normalizeScenarioBeat,
} from '@/lib/egoOkClientTherapyScenarioBeat';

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
  for (const line of Array.from(setA)) {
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
function dialogueContextToScenarioMode(contextLabel?: string): ClientTherapyScenarioMode {
  if (!contextLabel) return 'dialogue';
  if (/혼자|메모|한 줄 메모/.test(contextLabel)) return 'solo';
  if (/일상|해 보는/.test(contextLabel)) return 'action';
  if (/상담/.test(contextLabel)) return 'dialogue';
  return 'dialogue';
}

/** 「상담·실천 장면」 문자열을 실전예제 카드용 구조로 변환 */
export function practicalScenariosFromDialogueScenes(scenes: string[]): ClientTherapyPracticalScenario[] {
  return pickDiverseDialogueScenes(scenes, CLIENT_THERAPY_SCENES_PER_TOPIC).map((raw) => {
    const { contextLabel, lines } = parseDialogueScene(raw);
    return {
      mode: dialogueContextToScenarioMode(contextLabel),
      heading: contextLabel ?? '실천 장면',
      beats: lines.map((line) => {
        if (line.role === '나레이션') {
          const norm = normalizeScenarioBeat({ text: line.text });
          return { direction: norm.direction, line: norm.line };
        }
        const speaker = displayScenarioSpeakerLabel(line.role);
        return normalizeScenarioBeat({ speaker, text: line.text });
      }),
    };
  });
}

/** steps만 있는 playbook(속마음·부정성 등)용 실전예제 생성 */
/** 속마음 자율치료 — 상담 정하기 + 일상 직접 이행(행동) + 저녁 메모 대본 */
export function buildInnerMindSelfHelpPracticalScenarios(
  row: InnerMindAnalysisRow,
  title: string,
  purpose: string,
  steps: string[],
): ClientTherapyPracticalScenario[] {
  const stepAt = (i: number) =>
    clipDialogueSpeakable(steps[Math.min(i, Math.max(0, steps.length - 1))] ?? purpose);
  const pairLine = `겉 ${row.egoShort}와 속 ${row.okShort}`;
  const topicShort = clipDialogueSpeakable(title, 48);

  const scenes = [
    dialogueScene('상담실·무엇을 할지 정하기', [
      {
        role: '나레이션',
        text: `이번 주 실천 주제는 「${topicShort}」입니다. 시험처럼 잘하는 게 아니라, 한 번만 해 보면 됩니다.`,
      },
      { role: '상담사', text: clipDialogueSpeakable(purpose) },
      { role: '내담자', text: stepAt(0) },
      {
        role: '내담자',
        text: `네. ${pairLine} 차이를 의식하면서, 이번 주 행동 하나와 날짜를 정할게요.`,
      },
    ]),
    dialogueScene('일상·직접 이행하는 날', [
      {
        role: '나레이션',
        text: '정해 둔 날, 아래 순서대로 직접 해 봅니다. (메모 → 행동 → 속마음 체크)',
      },
      { role: '내담자', text: stepAt(1) },
      { role: '내담자', text: stepAt(2) },
      {
        role: '나레이션',
        text: '행동 직후, 속마음이 조금이라도 가벼워졌는지 0~10으로 잠깐 떠올립니다.',
      },
    ]),
    dialogueScene('그날 저녁·한 줄 메모', [
      { role: '나레이션', text: '하루가 끝나고, 잠들기 전 메모장을 펼칩니다.' },
      { role: '내담자', text: stepAt(3) },
      { role: '내담자', text: '다음 상담 때 이 메모만 가져가면 되겠다.' },
    ]),
  ];
  return practicalScenariosFromDialogueScenes(scenes);
}

/** 부정성 자율치료 — 상담 정하기 + 일상 대화·행동 대본 + 저녁 메모 */
export function buildPolaritySelfHelpPracticalScenarios(
  row: EgogramPolarityRow,
  title: string,
  purpose: string,
  steps: string[],
): ClientTherapyPracticalScenario[] {
  const stepAt = (i: number) =>
    clipDialogueSpeakable(steps[Math.min(i, Math.max(0, steps.length - 1))] ?? purpose);
  const topicShort = clipDialogueSpeakable(title, 48);
  const alternativeLine = resolvePolarityAlternativeDialogueLine(row, steps[2]);
  const daily = buildPolarityDailySceneScript(row, alternativeLine);

  const scenes = [
    dialogueScene('상담실·무엇을 할지 정하기', [
      {
        role: '나레이션',
        text: `이번 주 실천 주제는 「${topicShort}」입니다. 시험처럼 잘하는 게 아니라, 한 번만 해 보면 됩니다.`,
      },
      { role: '상담사', text: clipDialogueSpeakable(purpose) },
      { role: '내담자', text: stepAt(0) },
      { role: '상담사', text: '그 장면에서 대신 쓸 말을 종이에 한 문장으로 적어 보세요. 소리 내 읽어도 됩니다.' },
      { role: '내담자', text: `(종이에 적으며) 「${alternativeLine}」` },
      {
        role: '내담자',
        text: `네. ${row.id}에서 쓸 날짜와 장소(예: ${daily.context.split('·')[0]})를 정해 둘게요.`,
      },
    ]),
    dialogueScene(daily.context, [
      { role: '나레이션', text: `정해 둔 날, 일상 속에서 「${topicShort}」을 시도합니다.` },
      ...daily.lines,
    ]),
    dialogueScene('그날 저녁·한 줄 메모', [
      { role: '나레이션', text: '하루가 끝나고, 잠들기 전 메모장을 펼칩니다.' },
      { role: '내담자', text: stepAt(3) },
      {
        role: '내담자',
        text: `(${row.id} 부정 ${row.negativePct}%) 오늘 대안 말·행동을 한 번 썼는지 체크합니다.`,
      },
      { role: '내담자', text: '다음 상담 때 이 메모만 가져가면 되겠다.' },
    ]),
  ];
  return practicalScenariosFromDialogueScenes(scenes);
}

export function buildPracticalScenariosFromPlaybookSteps(
  title: string,
  purpose: string,
  steps: string[],
): ClientTherapyPracticalScenario[] {
  const stubPlaybook: ClientTherapyPlaybook = {
    purpose,
    steps,
    topicSummary: title,
    topicDetail: '',
    whySelfHelp: '',
    egoTherapyImpact: '',
    expectedEffects: [],
    scenarios: [],
  };
  const scenes = buildDialogueScenesFromPlaybookTopic({ title, playbook: stubPlaybook });
  return practicalScenariosFromDialogueScenes(scenes);
}

export function buildDialogueScenesFromPlaybookTopic(example: ClientTherapyExampleItem): string[] {
  const topic = example.title;
  const { purpose, steps } = example.playbook;
  const stepAt = (i: number) => clipDialogueSpeakable(steps[Math.min(i, Math.max(0, steps.length - 1))] ?? purpose);
  const topicShort = clipDialogueSpeakable(topic, 42);

  const lastStepIndex = steps.length > 3 ? 3 : steps.length - 1;
  const dailyContexts = [
    '일상·내가 직접 해 보는 날',
    '직장·짧게 시도하는 날',
    '가정·한 번만 해 보는 날',
  ];
  const dailyContext =
    dailyContexts[
      (topic.length + (steps[0]?.length ?? 0) + purpose.length) % dailyContexts.length
    ]!;

  return [
    dialogueScene('상담실·무엇을 할지 정하기', [
      { role: '나레이션', text: `이번 주 실천 주제는 「${topicShort}」입니다. 시험처럼 잘하는 게 아니라, 한 번만 해 보면 됩니다.` },
      { role: '상담사', text: clipDialogueSpeakable(purpose) },
      { role: '내담자', text: stepAt(0) },
      { role: '내담자', text: '네. 이번 주 언제·어디서 해 볼지 정해 둘게요.' },
    ]),
    dialogueScene(dailyContext, [
      { role: '나레이션', text: `정해 둔 날, 일상 속에서 「${topicShort}」을 시도합니다.` },
      { role: '내담자', text: stepAt(1) },
      { role: '내담자', text: stepAt(2) },
      { role: '나레이션', text: '처음엔 어색해도 괜찮다고 했으니, 한 번만 해도 충분합니다.' },
    ]),
    dialogueScene('그날 저녁·한 줄 메모', [
      { role: '나레이션', text: '하루가 끝나고, 잠들기 전 메모장을 펼칩니다.' },
      { role: '내담자', text: stepAt(lastStepIndex) },
      { role: '내담자', text: '다음 상담 때 이 메모만 가져가면 되겠다.' },
    ]),
  ];
}