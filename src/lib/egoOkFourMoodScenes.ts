import { classifyEgogramContour } from '@/lib/egoOkEgogramContour';
import type { FourMoodLayerSpec, HiddenTraitTag, VisualTag } from '@/lib/egoOkFourMoodVisualTags';
import {
  hiddenTraitOverlayForMood,
  mergeVisualTags,
  resolveHiddenTraitTag,
  resolveSceneIllustrationFallback,
  resolveSceneIllustrationSrc,
  SCENE_LAYER_BIBLE,
  tagsFromTraitCopy,
} from '@/lib/egoOkFourMoodVisualTags';
import { egoPolaritySharePercents } from '@/lib/egoOkScaleTraitNarrative';
import { rawScoreToPlus243Tier } from '@/lib/egogram243Plus';
import { buildTraitOverviewPlainStrengthsWeaknesses } from '@/lib/egoOkTraitOverviewSummary';
import type { FourMoodId } from '@/lib/egoOkFourMoodTypes';
import { FOUR_MOOD_ORDER } from '@/lib/egoOkFourMoodTypes';
import type { EgoOkReport, EgoScaleId } from '@/lib/egoOkScoring';

export type { FourMoodId } from '@/lib/egoOkFourMoodTypes';
export { FOUR_MOOD_ORDER } from '@/lib/egoOkFourMoodTypes';
export type { FourMoodLayerSpec, HiddenTraitTag, VisualTag } from '@/lib/egoOkFourMoodVisualTags';
export { SCENE_LAYER_BIBLE, TRAIT_COPY_KEYWORD_TAGS, HIDDEN_TRAIT_OVERLAY } from '@/lib/egoOkFourMoodVisualTags';

export const FOUR_MOOD_ILLUSTRATION_SRC: Record<FourMoodId, string> = {
  hui: '/ego-ok/four-moods/mood-hui.jpg',
  nu: '/ego-ok/four-moods/mood-nu.jpg',
  ai: '/ego-ok/four-moods/mood-ai.jpg',
  le: '/ego-ok/four-moods/mood-le.jpg',
};

/** 전체적인 성격특성 — 희·노·애·락 섹션 공통 일러스트 (4컷 대신 1장) */
export const TRAIT_FOUR_MOODS_HERO_SRC = '/ego-ok/four-moods/trait-overview-mind-crew.webp';

export type FourMoodCard = {
  id: FourMoodId;
  hanja: string;
  title: string;
  subtitle: string;
  caption: string;
  detail: string;
  sceneKey: string;
  /** 장면·장단점·숨은 특성에서 합성된 시각 태그 */
  visualTags: VisualTag[];
  layers: FourMoodLayerSpec;
  /** 전역 1개 — 해당 카드에만 반투명 소품으로 표시 */
  hiddenTraitTag: HiddenTraitTag;
  illustrationSrc: string;
  illustrationFallbackSrc: string;
};

type SceneLine = { key: string; caption: string; detail: string };

const FRAME: Record<FourMoodId, Pick<FourMoodCard, 'hanja' | 'title' | 'subtitle'>> = {
  hui: { hanja: '喜', title: '희', subtitle: '좋은 일이 생겼을 때' },
  nu: { hanja: '怒', title: '노', subtitle: '어긋나거나 불공정할 때' },
  ai: { hanja: '哀', title: '애', subtitle: '서운하거나 외로울 때' },
  le: { hanja: '乐', title: '락', subtitle: '편히 쉬고 즐길 때' },
};

const HUI: SceneLine[] = [
  { key: 'hui-fc-express', caption: '기쁠 때 표정과 말이 먼저 나가는 편입니다.', detail: '즐거움을 숨기기보다 드러내 관계를 밝게 만듭니다.' },
  { key: 'hui-np-share', caption: '좋은 소식을 나누며 주변 분위기를 살리는 편입니다.', detail: '칭찬과 격려로 기쁨을 함께 키우려 합니다.' },
  { key: 'hui-a-contained', caption: '기쁨을 차분히 삼키고 행동으로 보여 주는 편입니다.', detail: '크게 떠들기보다 계획과 실행에 옮깁니다.' },
  { key: 'hui-ac-modest', caption: '기쁠 때도 눈치를 보며 조용히 웃는 편입니다.', detail: '자기 자리를 지키며 상대 기분을 먼저 봅니다.' },
  { key: 'hui-low-energy', caption: '기쁨도 작고 조용하게 표현하는 편입니다.', detail: '에너지가 낮을 때는 크게 드러나지 않습니다.' },
  { key: 'hui-default', caption: '좋은 일이 있으면 마음이 밝아지는 편입니다.', detail: '상황에 맞게 기쁨을 나누거나 간직합니다.' },
];

const NU: SceneLine[] = [
  { key: 'nu-cp-boundary', caption: '규칙이 어긋나면 말이 단단해지기 쉽습니다.', detail: '원칙과 약속을 지키려는 마음이 앞섭니다.' },
  { key: 'nu-cp-critic', caption: '불공정하다고 느끼면 바로잡으려는 편입니다.', detail: '비판 톤이 강해지면 관계가 경직될 수 있습니다.' },
  { key: 'nu-a-cool', caption: '억울할 때 감정보다 이치를 먼저 꺼내는 편입니다.', detail: '차갑게 들릴 수 있어 말투를 돌보면 좋습니다.' },
  { key: 'nu-u-skeptic', caption: '실망이 쌓이면 경계와 거리가 먼저 생깁니다.', detail: '사람을 의심하기보다 사실 확인이 필요합니다.' },
  { key: 'nu-np-suppress', caption: '화가 나도 일단 참고 맞추다가 나중에 터지기 쉽습니다.', detail: '거절하지 못해 속으로 쌓일 수 있습니다.' },
  { key: 'nu-default', caption: '불편할 때 몸이 긴장하고 말이 짧아지기 쉽습니다.', detail: '쉬어 가며 경계를 말로 풀어 주면 좋습니다.' },
];

const AI: SceneLine[] = [
  { key: 'ai-ac-hurt', caption: '서운함을 삼키다 혼자 잠기기 쉽습니다.', detail: '말하지 못한 마음이 쌓이면 힘이 빠집니다.' },
  { key: 'ai-ac-guilt', caption: '거절 뒤 오래 미안해하며 움츠러들 수 있습니다.', detail: '착한 역할에 맞추다 자존감이 줄 수 있습니다.' },
  { key: 'ai-i-low', caption: '부족하다는 느낌에 눈물이 가까워지기 쉽습니다.', detail: '스스로를 돌보는 말이 먼저 필요합니다.' },
  { key: 'ai-fc-muted', caption: '슬플 때 표현이 막혀 더 답답하게 느껴질 수 있습니다.', detail: '작은 말 한마디로 풀 수 있는 경우가 많습니다.' },
  { key: 'ai-np-tired', caption: '남 일까지 떠안다 지쳐 서운해지기 쉽습니다.', detail: '도와주기 전에 내 한계를 먼저 봅니다.' },
  { key: 'ai-default', caption: '외롭거나 서운할 때 조용히 물러나는 편입니다.', detail: '가까운 사람에게 마음을 조금만 나눠 봅니다.' },
];

const LE: SceneLine[] = [
  { key: 'le-fc-play', caption: '일상에서 놀이와 웃음으로 긴장을 푸는 편입니다.', detail: '별일 없어도 가볍게 즐길 거리를 찾습니다.' },
  { key: 'le-a-calm', caption: '혼자만의 시간에 생각을 정리하며 쉬는 편입니다.', detail: '조용한 취미가 마음을 채웁니다.' },
  { key: 'le-balanced', caption: '무리 없이 사람과도 혼자도 편한 편입니다.', detail: '에너지가 고르게 흐를 때 안정감이 큽니다.' },
  { key: 'le-np-warm', caption: '따뜻한 대화와 소소한 만남이 쉼이 됩니다.', detail: '관계 속 여유가 즐거움입니다.' },
  { key: 'le-low-energy', caption: '쉬는 것이 최고의 즐거움에 가깝습니다.', detail: '몸과 마음을 회복하는 데 시간을 씁니다.' },
  { key: 'le-default', caption: '바쁘지 않을 때 마음이 느슨해지는 편입니다.', detail: '작은 즐거움을 의식적으로 챙기면 좋습니다.' },
];

const POOLS: Record<FourMoodId, SceneLine[]> = { hui: HUI, nu: NU, ai: AI, le: LE };

function stageOf(report: EgoOkReport, id: EgoScaleId): number {
  const scale = report.egogram.find((s) => s.id === id)!;
  return rawScoreToPlus243Tier(scale.raw).stage;
}

function negPct(report: EgoOkReport, id: EgoScaleId): number {
  const scale = report.egogram.find((s) => s.id === id)!;
  return egoPolaritySharePercents(scale.positiveRaw, scale.negativeRaw).negPct;
}

function okRaw(report: EgoOkReport, id: 'U+' | 'U-' | 'I+' | 'I-'): number {
  return report.okgram.find((s) => s.id === id)?.raw ?? 0;
}

function meanStage(report: EgoOkReport): number {
  const stages = report.egogram.map((s) => rawScoreToPlus243Tier(s.raw).stage);
  return stages.reduce((a, b) => a + b, 0) / stages.length;
}

function pickScene(mood: FourMoodId, scores: Record<string, number>): SceneLine {
  const pool = POOLS[mood];
  let bestKey = `${mood}-default`;
  let best = 0;
  for (const [key, weight] of Object.entries(scores)) {
    if (weight > best) {
      best = weight;
      bestKey = key;
    }
  }
  return pool.find((p) => p.key === bestKey) ?? pool.find((p) => p.key.endsWith('-default'))!;
}

function scoreHui(report: EgoOkReport, veryLow: boolean): Record<string, number> {
  if (veryLow) return { 'hui-low-energy': 10 };
  const fc = stageOf(report, 'FC');
  const np = stageOf(report, 'NP');
  const a = stageOf(report, 'A');
  const ac = stageOf(report, 'AC');
  return {
    'hui-fc-express': fc * 1.1 + (fc >= 5 ? 2 : 0),
    'hui-np-share': np * 1.05,
    'hui-a-contained': a * 1.0,
    'hui-ac-modest': ac * 0.95 + (ac >= np ? 1.5 : 0),
    'hui-default': 1,
  };
}

function scoreNu(report: EgoOkReport): Record<string, number> {
  const cp = stageOf(report, 'CP');
  const a = stageOf(report, 'A');
  const uMinus = okRaw(report, 'U-');
  const np = stageOf(report, 'NP');
  const cpNeg = negPct(report, 'CP');
  return {
    'nu-cp-boundary': cp * 1.05,
    'nu-cp-critic': cp * 0.9 + cpNeg * 0.08,
    'nu-a-cool': a * 1.1,
    'nu-u-skeptic': (uMinus - 20) * 0.35,
    'nu-np-suppress': np * 0.85 + negPct(report, 'NP') * 0.05,
    'nu-default': 1,
  };
}

function scoreAi(report: EgoOkReport, veryLow: boolean): Record<string, number> {
  const ac = stageOf(report, 'AC');
  const iMinus = okRaw(report, 'I-');
  const fc = stageOf(report, 'FC');
  const np = stageOf(report, 'NP');
  return {
    'ai-ac-hurt': ac * 1.0 + negPct(report, 'AC') * 0.06,
    'ai-ac-guilt': ac * 0.95 + (negPct(report, 'AC') >= 50 ? 2 : 0),
    'ai-i-low': (iMinus - 18) * 0.4,
    'ai-fc-muted': (6 - fc) * 1.2 + (veryLow ? 1 : 0),
    'ai-np-tired': np * 0.7 + negPct(report, 'NP') * 0.04,
    'ai-default': 1,
  };
}

function scoreLe(report: EgoOkReport, veryLow: boolean): Record<string, number> {
  if (veryLow) return { 'le-low-energy': 10 };
  const fc = stageOf(report, 'FC');
  const a = stageOf(report, 'A');
  const np = stageOf(report, 'NP');
  const stages = report.egogram.map((s) => rawScoreToPlus243Tier(s.raw).stage);
  const spread = Math.max(...stages) - Math.min(...stages);
  const contour = classifyEgogramContour(report.egogram);
  return {
    'le-fc-play': fc * 1.15,
    'le-a-calm': a * 1.0,
    'le-balanced': spread <= 8 || contour === 'flat' ? 4.5 : 0.5,
    'le-np-warm': np * 1.0,
    'le-default': 1,
  };
}

export function buildFourMoodCards(report: EgoOkReport): FourMoodCard[] {
  const mean = meanStage(report);
  const veryLow = mean < 2.4;
  const { strengths, weaknesses } = buildTraitOverviewPlainStrengthsWeaknesses(report);
  const copyTags = tagsFromTraitCopy(strengths, weaknesses);
  const globalHidden = resolveHiddenTraitTag(report);

  const picks: { mood: FourMoodId; scores: Record<string, number> }[] = [
    { mood: 'hui', scores: scoreHui(report, veryLow) },
    { mood: 'nu', scores: scoreNu(report) },
    { mood: 'ai', scores: scoreAi(report, veryLow) },
    { mood: 'le', scores: scoreLe(report, veryLow) },
  ];

  const byId = Object.fromEntries(
    picks.map(({ mood, scores }) => {
      const line = pickScene(mood, scores);
      const frame = FRAME[mood];
      const bible = SCENE_LAYER_BIBLE[line.key];
      const visualTags = mergeVisualTags(line.key, copyTags);
      const hiddenTraitTag = hiddenTraitOverlayForMood(globalHidden, mood);
      return [
        mood,
        {
          id: mood,
          ...frame,
          caption: line.caption,
          detail: line.detail,
          sceneKey: line.key,
          visualTags,
          layers: bible?.layers ?? SCENE_LAYER_BIBLE[`${mood}-default`]!.layers,
          hiddenTraitTag,
          illustrationSrc: resolveSceneIllustrationSrc(line.key, mood),
          illustrationFallbackSrc: resolveSceneIllustrationFallback(mood),
        } satisfies FourMoodCard,
      ];
    }),
  ) as Record<FourMoodId, FourMoodCard>;

  return FOUR_MOOD_ORDER.map((id) => byId[id]);
}

export const FOUR_MOODS_SECTION_TITLE = '나의 네 가지 모습';
export const FOUR_MOODS_SECTION_SUBTITLE = '희·노·애·락으로 보는 나';
export const FOUR_MOODS_DISCLAIMER =
  '※ 기억을 돕는 비유 그림이며, 성격을 단정하지 않습니다.';