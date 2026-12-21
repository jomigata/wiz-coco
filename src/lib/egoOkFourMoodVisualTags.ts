import { classifyEgogramContour } from '@/lib/egoOkEgogramContour';
import type { FourMoodId } from '@/lib/egoOkFourMoodTypes';
import { egoPolaritySharePercents } from '@/lib/egoOkScaleTraitNarrative';
import { rawScoreToPlus243Tier } from '@/lib/egogram243Plus';
import type { EgoOkReport, EgoScaleId } from '@/lib/egoOkScoring';

export type VisualTag =
  | 'joy-express'
  | 'joy-share'
  | 'joy-quiet'
  | 'joy-modest'
  | 'anger-boundary'
  | 'anger-critic'
  | 'anger-cool'
  | 'anger-distance'
  | 'anger-suppress'
  | 'sorrow-withdraw'
  | 'sorrow-guilt'
  | 'sorrow-self-doubt'
  | 'sorrow-muted'
  | 'sorrow-burnout'
  | 'leisure-play'
  | 'leisure-calm'
  | 'leisure-balance'
  | 'leisure-warm'
  | 'leisure-rest'
  | 'energy-low'
  | 'energy-high'
  | 'strength-warmth'
  | 'strength-order'
  | 'strength-think'
  | 'strength-creative'
  | 'strength-cooperate'
  | 'weakness-rigid'
  | 'weakness-doubt'
  | 'weakness-exhaust'
  | 'weakness-suspicion';

export type HiddenTraitTag =
  | 'hidden-ac-compliance'
  | 'hidden-np-overgive'
  | 'hidden-cp-sharp'
  | 'hidden-fc-blocked'
  | 'hidden-u-cynic'
  | 'hidden-i-insecure'
  | 'hidden-a-detached'
  | null;

export type FourMoodLayerSpec = {
  expression: string;
  pose: string;
  props: string[];
  lighting: string;
  socialDistance: string;
};

/** sceneKey → 기본 visualTags + 레이어 책 (일러스트 제작·합성용) */
export const SCENE_LAYER_BIBLE: Record<
  string,
  { mood: FourMoodId; visualTags: VisualTag[]; layers: FourMoodLayerSpec }
> = {
  'hui-fc-express': {
    mood: 'hui',
    visualTags: ['joy-express', 'strength-creative'],
    layers: {
      expression: '밝은 웃음, 눈이 반초승달',
      pose: '손을 들어 인사하거나 박수',
      props: ['색종이 조각', '열린 창문'],
      lighting: '따뜻한 오전 햇살',
      socialDistance: '사람과 한 걸음 거리',
    },
  },
  'hui-np-share': {
    mood: 'hui',
    visualTags: ['joy-share', 'strength-warmth'],
    layers: {
      expression: '따뜻한 미소, 상대를 바라봄',
      pose: '어깨를 살짝 기대거나 차 손잡기',
      props: ['따뜻한 음료 두 잔'],
      lighting: '부드러운 실내등',
      socialDistance: '가까움',
    },
  },
  'hui-a-contained': {
    mood: 'hui',
    visualTags: ['joy-quiet', 'strength-think'],
    layers: {
      expression: '잔잔한 미소',
      pose: '노트에 체크, 고개 끄덕임',
      props: ['체크리스트', '시계'],
      lighting: '차분한 책상 조명',
      socialDistance: '혼자 + 멀리 있는 사람 실루엣',
    },
  },
  'hui-ac-modest': {
    mood: 'hui',
    visualTags: ['joy-modest', 'strength-cooperate'],
    layers: {
      expression: '조용한 웃음, 눈 내림',
      pose: '손 모아 인사',
      props: ['문틈', '작은 꽃'],
      lighting: '은은함',
      socialDistance: '한 발 물러섬',
    },
  },
  'hui-low-energy': {
    mood: 'hui',
    visualTags: ['joy-quiet', 'energy-low'],
    layers: {
      expression: '살짝 미소',
      pose: '의자에 기대앉음',
      props: ['담요', '창밖 빛'],
      lighting: '낮은 채도',
      socialDistance: '혼자',
    },
  },
  'hui-default': {
    mood: 'hui',
    visualTags: ['joy-express'],
    layers: {
      expression: '편안한 웃음',
      pose: '자연스러운 서기',
      props: ['작은 축하 배너'],
      lighting: '중간 밝기',
      socialDistance: '보통',
    },
  },
  'nu-cp-boundary': {
    mood: 'nu',
    visualTags: ['anger-boundary', 'strength-order'],
    layers: {
      expression: '입꼬리 고정, 눈썹 살짝 내려감',
      pose: '손바닥 멈춤 제스처',
      props: ['책상 위 규칙 카드', '문틈'],
      lighting: '대비 있는 쿨톤',
      socialDistance: '팔 길이',
    },
  },
  'nu-cp-critic': {
    mood: 'nu',
    visualTags: ['anger-critic', 'weakness-rigid'],
    layers: {
      expression: '진지함, 입술 굳힘',
      pose: '손가락으로 문서 가리킴',
      props: ['서류', '연필'],
      lighting: '책상 위 스포트',
      socialDistance: '마주 앉음',
    },
  },
  'nu-a-cool': {
    mood: 'nu',
    visualTags: ['anger-cool', 'strength-think'],
    layers: {
      expression: '감정 최소, 시선은 상대',
      pose: '팔짱 가볍게 또는 책상 짚음',
      props: ['노트북', '차가운 차'],
      lighting: '청백색',
      socialDistance: '테이블 건너',
    },
  },
  'nu-u-skeptic': {
    mood: 'nu',
    visualTags: ['anger-distance', 'weakness-suspicion'],
    layers: {
      expression: '눈썹 살짝 치켜듦',
      pose: '팔짱, 몸 기울임',
      props: ['닫힌 노트', '안경'],
      lighting: '그림자 살짝',
      socialDistance: '멀리',
    },
  },
  'nu-np-suppress': {
    mood: 'nu',
    visualTags: ['anger-suppress', 'weakness-exhaust'],
    layers: {
      expression: '웃는 얼굴이지만 눈 없음',
      pose: '손등으로 입 가리며 고개 끄덕',
      props: ['쌓인 접시/서류'],
      lighting: '피곤한 형광등',
      socialDistance: '가깝지만 긴장',
    },
  },
  'nu-default': {
    mood: 'nu',
    visualTags: ['anger-boundary'],
    layers: {
      expression: '긴장',
      pose: '어깨 올림',
      props: ['시계'],
      lighting: '중간',
      socialDistance: '보통',
    },
  },
  'ai-ac-hurt': {
    mood: 'ai',
    visualTags: ['sorrow-withdraw', 'weakness-exhaust'],
    layers: {
      expression: '입술 깨묾, 시선 아래',
      pose: '무릎 위 팔, 구부정',
      props: ['빈 의자 옆'],
      lighting: '창가 그늘',
      socialDistance: '혼자',
    },
  },
  'ai-ac-guilt': {
    mood: 'ai',
    visualTags: ['sorrow-guilt', 'weakness-doubt'],
    layers: {
      expression: '미안한 눈',
      pose: '손 모아 사과',
      props: ['문자 메시지 화면(문자 없음)'],
      lighting: '스마트폰 빛',
      socialDistance: '혼자',
    },
  },
  'ai-i-low': {
    mood: 'ai',
    visualTags: ['sorrow-self-doubt', 'weakness-doubt'],
    layers: {
      expression: '눈시울 붉음',
      pose: '거울 또는 창밖 응시',
      props: ['작은 거울'],
      lighting: '흐림',
      socialDistance: '혼자',
    },
  },
  'ai-fc-muted': {
    mood: 'ai',
    visualTags: ['sorrow-muted'],
    layers: {
      expression: '무표정에 가까움',
      pose: '입을 다물고 손 주머니',
      props: ['막힌 마이크 실루엣'],
      lighting: '단조',
      socialDistance: '멀리 있는 친구 실루엣',
    },
  },
  'ai-np-tired': {
    mood: 'ai',
    visualTags: ['sorrow-burnout', 'weakness-exhaust'],
    layers: {
      expression: '지친 눈',
      pose: '소파에 쓰러짐',
      props: ['도움 요청 스티커 여러 개'],
      lighting: '늦은 저녁',
      socialDistance: '혼자',
    },
  },
  'ai-default': {
    mood: 'ai',
    visualTags: ['sorrow-withdraw'],
    layers: {
      expression: '조용한 슬픔',
      pose: '창밖 보기',
      props: ['비 오는 창'],
      lighting: '차분',
      socialDistance: '혼자',
    },
  },
  'le-fc-play': {
    mood: 'le',
    visualTags: ['leisure-play', 'strength-creative'],
    layers: {
      expression: '장난스러운 미소',
      pose: '취미 자세(기타/그림)',
      props: ['취미 도구'],
      lighting: '따뜻한 오후',
      socialDistance: '선택적 동행',
    },
  },
  'le-a-calm': {
    mood: 'le',
    visualTags: ['leisure-calm', 'strength-think'],
    layers: {
      expression: '편안',
      pose: '독서 또는 차 마심',
      props: ['책', '찻잔'],
      lighting: '스탠드 부드러움',
      socialDistance: '혼자',
    },
  },
  'le-balanced': {
    mood: 'le',
    visualTags: ['leisure-balance'],
    layers: {
      expression: '여유',
      pose: '산책',
      props: ['가방', '나무'],
      lighting: '자연광',
      socialDistance: '보통',
    },
  },
  'le-np-warm': {
    mood: 'le',
    visualTags: ['leisure-warm', 'strength-warmth'],
    layers: {
      expression: '부드러운 웃음',
      pose: '벤치에 나란히',
      props: ['공원 벤치'],
      lighting: '골든아워',
      socialDistance: '친구와 근접',
    },
  },
  'le-low-energy': {
    mood: 'le',
    visualTags: ['leisure-rest', 'energy-low'],
    layers: {
      expression: '나른한 편안',
      pose: '침대/소파 누움',
      props: ['베개', '물컵'],
      lighting: '어두운 휴식',
      socialDistance: '혼자',
    },
  },
  'le-default': {
    mood: 'le',
    visualTags: ['leisure-rest'],
    layers: {
      expression: '느슨함',
      pose: '스트레칭',
      props: ['시계 없음'],
      lighting: '부드러움',
      socialDistance: '혼자',
    },
  },
};

/** 장점·단점 문장 키워드 → 추가 visualTag */
export const TRAIT_COPY_KEYWORD_TAGS: { pattern: RegExp; tags: VisualTag[]; source: 'strength' | 'weakness' | 'both' }[] = [
  { pattern: /따뜻|배려|돌봄|격려|나누/, tags: ['strength-warmth', 'joy-share'], source: 'strength' },
  { pattern: /규칙|약속|원칙|책임|질서/, tags: ['strength-order', 'anger-boundary'], source: 'strength' },
  { pattern: /판단|차분|사실|정리|합리/, tags: ['strength-think', 'joy-quiet'], source: 'strength' },
  { pattern: /창의|즐거움|표현|웃음|활력/, tags: ['strength-creative', 'leisure-play'], source: 'strength' },
  { pattern: /협력|맞춤|조율|양보/, tags: ['strength-cooperate', 'joy-modest'], source: 'strength' },
  { pattern: /에너지가 매우 낮|조용하고 위축/, tags: ['energy-low', 'leisure-rest'], source: 'strength' },
  { pattern: /경직|위축|비판|단단|집착/, tags: ['weakness-rigid', 'anger-critic'], source: 'weakness' },
  { pattern: /자기비하|과순응|부족|자존감/, tags: ['weakness-doubt', 'sorrow-guilt'], source: 'weakness' },
  { pattern: /지치|소진|떠안|미루/, tags: ['weakness-exhaust', 'sorrow-burnout'], source: 'weakness' },
  { pattern: /의심|실망|경계/, tags: ['weakness-suspicion', 'anger-distance'], source: 'weakness' },
  { pattern: /차갑|감정과 놀이가 약/, tags: ['anger-cool', 'sorrow-muted'], source: 'weakness' },
];

export const HIDDEN_TRAIT_OVERLAY: Record<
  Exclude<HiddenTraitTag, null>,
  { label: string; title: string; corner: 'top-right' | 'top-left' | 'bottom-right' }
> = {
  'hidden-ac-compliance': {
    label: '맞춤',
    title: '겉으론 괜찮아 보이지만, 눈치보거나 맞추려는 마음이 잘 드러나지 않을 수 있습니다.',
    corner: 'top-right',
  },
  'hidden-np-overgive': {
    label: '돌봄',
    title: '남을 챙기는 마음이 강해, 내 피로는 잘 안 보일 수 있습니다.',
    corner: 'top-right',
  },
  'hidden-cp-sharp': {
    label: '원칙',
    title: '단호한 말투가 평소에도 살짝 남아 있을 수 있습니다.',
    corner: 'top-left',
  },
  'hidden-fc-blocked': {
    label: '표현',
    title: '즐거움·말하기가 평소보다 잘 막혀 보일 수 있습니다.',
    corner: 'bottom-right',
  },
  'hidden-u-cynic': {
    label: '거리',
    title: '사람을 믿기 전에 한 번 더 거리를 두는 편일 수 있습니다.',
    corner: 'top-left',
  },
  'hidden-i-insecure': {
    label: '자신감',
    title: '스스로를 낮게 보는 마음이 겉으로 잘 안 드러날 수 있습니다.',
    corner: 'top-right',
  },
  'hidden-a-detached': {
    label: '생각',
    title: '감정보다 생각이 앞서, 차갑게 비칠 수 있습니다.',
    corner: 'top-left',
  },
};

function stageOf(report: EgoOkReport, id: EgoScaleId): number {
  return rawScoreToPlus243Tier(report.egogram.find((s) => s.id === id)!.raw).stage;
}

function negPct(report: EgoOkReport, id: EgoScaleId): number {
  const scale = report.egogram.find((s) => s.id === id)!;
  return egoPolaritySharePercents(scale.positiveRaw, scale.negativeRaw).negPct;
}

/** 겉 점수는 보통인데 부정 %·오케이 편차가 큰 “숨은” 패턴 */
export function resolveHiddenTraitTag(report: EgoOkReport): HiddenTraitTag {
  type Cand = { tag: HiddenTraitTag; score: number };
  const cands: Cand[] = [];

  const okVals = Object.fromEntries(report.okgram.map((s) => [s.id, s.raw])) as Record<
    'U+' | 'U-' | 'I+' | 'I-',
    number
  >;
  const okMean = (okVals['U+'] + okVals['U-'] + okVals['I+'] + okVals['I-']) / 4;

  for (const id of ['CP', 'NP', 'A', 'FC', 'AC'] as const) {
    const st = stageOf(report, id);
    const neg = negPct(report, id);
    if (st >= 3 && st <= 5 && neg >= 52) {
      const map: Partial<Record<EgoScaleId, HiddenTraitTag>> = {
        AC: 'hidden-ac-compliance',
        NP: 'hidden-np-overgive',
        CP: 'hidden-cp-sharp',
        FC: 'hidden-fc-blocked',
        A: 'hidden-a-detached',
      };
      const tag = map[id];
      if (tag) cands.push({ tag, score: neg + (6 - Math.abs(st - 4)) });
    }
    if (id === 'FC' && st <= 3 && neg >= 45) {
      cands.push({ tag: 'hidden-fc-blocked', score: neg + 5 });
    }
  }

  if (okVals['U-'] - okMean >= 3 && okVals['U-'] >= 20) {
    cands.push({ tag: 'hidden-u-cynic', score: okVals['U-'] - okMean + negPct(report, 'CP') * 0.05 });
  }
  if (okVals['I-'] - okMean >= 2.5 && okVals['I-'] >= 18) {
    cands.push({ tag: 'hidden-i-insecure', score: okVals['I-'] - okMean });
  }

  const contour = classifyEgogramContour(report.egogram);
  if (contour === 'M' && stageOf(report, 'A') >= 5) {
    const childAvg = (stageOf(report, 'FC') + stageOf(report, 'AC')) / 2;
    if (childAvg <= stageOf(report, 'A') - 1) {
      cands.push({ tag: 'hidden-a-detached', score: 4 });
    }
  }

  cands.sort((a, b) => b.score - a.score);
  return cands[0]?.tag ?? null;
}

export function tagsFromTraitCopy(strengths: string, weaknesses: string): VisualTag[] {
  const out: VisualTag[] = [];
  const strengthText = strengths ?? '';
  const weaknessText = weaknesses ?? '';
  for (const row of TRAIT_COPY_KEYWORD_TAGS) {
    const useStrength = row.source === 'strength' || row.source === 'both';
    const useWeak = row.source === 'weakness' || row.source === 'both';
    if (useStrength && row.pattern.test(strengthText)) out.push(...row.tags);
    if (useWeak && row.pattern.test(weaknessText)) out.push(...row.tags);
  }
  return Array.from(new Set(out));
}

export function mergeVisualTags(sceneKey: string, extra: VisualTag[]): VisualTag[] {
  const base = SCENE_LAYER_BIBLE[sceneKey]?.visualTags ?? [];
  const set = new Set<VisualTag>([...base, ...extra]);
  return Array.from(set);
}

/** sceneKey별 화면 틴트 — 동일 베이스 jpg일 때도 결과 차이가 보이도록 */
export const SCENE_FRAME_ACCENT: Record<string, string> = {
  'hui-fc-express': 'from-amber-400/45 via-orange-500/15 to-sky-950/30',
  'hui-np-share': 'from-rose-300/35 via-amber-200/10 to-sky-950/25',
  'hui-a-contained': 'from-sky-400/30 via-slate-500/10 to-slate-950/40',
  'hui-ac-modest': 'from-violet-300/25 via-slate-400/10 to-slate-950/35',
  'hui-low-energy': 'from-slate-400/20 via-slate-600/15 to-slate-950/50',
  'hui-default': 'from-amber-300/30 via-transparent to-slate-950/30',
  'nu-cp-boundary': 'from-rose-500/40 via-red-900/20 to-slate-950/45',
  'nu-cp-critic': 'from-red-400/35 via-orange-900/15 to-slate-950/40',
  'nu-a-cool': 'from-cyan-400/25 via-slate-500/20 to-slate-950/45',
  'nu-u-skeptic': 'from-slate-500/35 via-violet-900/15 to-slate-950/50',
  'nu-np-suppress': 'from-amber-600/25 via-rose-900/25 to-slate-950/45',
  'nu-default': 'from-rose-400/30 via-transparent to-slate-950/35',
  'ai-ac-hurt': 'from-indigo-500/35 via-violet-900/25 to-slate-950/55',
  'ai-ac-guilt': 'from-violet-400/30 via-indigo-950/30 to-slate-950/50',
  'ai-i-low': 'from-blue-400/25 via-indigo-900/20 to-slate-950/50',
  'ai-fc-muted': 'from-slate-500/35 via-indigo-800/15 to-slate-950/55',
  'ai-np-tired': 'from-amber-700/20 via-violet-800/25 to-slate-950/50',
  'ai-default': 'from-indigo-400/28 via-slate-800/20 to-slate-950/45',
  'le-fc-play': 'from-emerald-400/40 via-teal-500/15 to-sky-950/25',
  'le-a-calm': 'from-sky-300/25 via-teal-800/15 to-slate-950/40',
  'le-balanced': 'from-teal-400/30 via-emerald-600/10 to-slate-950/35',
  'le-np-warm': 'from-amber-200/30 via-emerald-500/15 to-slate-950/30',
  'le-low-energy': 'from-slate-500/25 via-emerald-900/15 to-slate-950/50',
  'le-default': 'from-emerald-300/28 via-transparent to-slate-950/35',
};

export function sceneFrameAccentClass(sceneKey: string, mood: FourMoodId): string {
  return (
    SCENE_FRAME_ACCENT[sceneKey] ??
    ({
      hui: 'from-amber-300/30 via-transparent to-slate-950/30',
      nu: 'from-rose-400/30 via-transparent to-slate-950/35',
      ai: 'from-indigo-400/28 via-transparent to-slate-950/45',
      le: 'from-emerald-300/28 via-transparent to-slate-950/35',
    }[mood] as string)
  );
}

/** 브라우저·CDN 캐시 구분 + 장면별 URL (내용 교체 시 sceneKey로 갱신) */
export function resolveSceneIllustrationSrc(sceneKey: string, _mood: FourMoodId): string {
  return `/ego-ok/four-moods/scenes/${sceneKey}.jpg?v=${encodeURIComponent(sceneKey)}`;
}

export function resolveSceneIllustrationFallback(mood: FourMoodId): string {
  return `/ego-ok/four-moods/mood-${mood}.jpg`;
}

/** 카드마다 숨은 특성 오버레이를 붙일 mood (애·노에 가중, 없으면 희 구석) */
export function hiddenTraitOverlayForMood(
  hidden: HiddenTraitTag,
  mood: FourMoodId,
): HiddenTraitTag {
  if (!hidden) return null;
  if (mood === 'ai' || mood === 'nu') return hidden;
  if (mood === 'hui' && (hidden === 'hidden-ac-compliance' || hidden === 'hidden-i-insecure')) {
    return hidden;
  }
  if (mood === 'le' && hidden === 'hidden-fc-blocked') return hidden;
  return null;
}