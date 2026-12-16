import type { EgoOkScaleScore, EgoScaleId } from '@/lib/egoOkScoring';
import {
  EGO_SCALE_PATTERN_ORDER,
  rawScoreToPlus243Tier,
  type Plus243Stage,
} from '@/lib/egogram243Plus';
import { classifyEgogramContour, egogramContourShortLabel } from '@/lib/egoOkEgogramContour';
import {
  isDeficitStage,
  isExcessStage,
  isUrgentRaiseStage,
} from '@/lib/egogramManualNineStage';
import type { CounselScaleRow } from '@/lib/egoOkPlus243CounselBrief';
import { plus243StageBand } from '@/lib/egogram243Plus';
import { resolveEgogramFormLabel } from '@/lib/egoOkFormPattern';

/** 상담·리포트용 스타일 형용사 풀 (패턴 매칭·확장 목록) */
export const EGO_PATTERN_STYLE_WORD_LEXICON = [
  '명랑',
  '낙관',
  '해맑',
  '유쾌',
  '밝음',
  '순수',
  '천진',
  '생기',
  '활기',
  '즐거움',
  '따뜻',
  '다정',
  '포근',
  '온화',
  '부드러움',
  '헌신',
  '돌봄',
  '배려',
  '공감',
  '수용',
  '격려',
  '친절',
  '상냥',
  '온순',
  '섬세',
  '냉정',
  '차분',
  '이성',
  '합리',
  '냉철',
  '침착',
  '분석',
  '판단',
  '계획',
  '체계',
  '꼼꼼',
  '정확',
  '신중',
  '조심',
  '현실',
  '까칠',
  '엄격',
  '냉소',
  '비판',
  '통제',
  '원칙',
  '규율',
  '잔소리',
  '고집',
  '완고',
  '날카로움',
  '직설',
  '단호',
  '강압',
  '우유부단',
  '망설임',
  '양가',
  '중립',
  '균형',
  '온건',
  '중용',
  '안정',
  '차분',
  '유연',
  '융통',
  '순응',
  '협조',
  '경청',
  '맞춤',
  '겸손',
  '내성',
  '수줍',
  '위축',
  '소극',
  '무기력',
  '피곤',
  '우울',
  '염세',
  '불안',
  '예민',
  '긴장',
  '경계',
  '의심',
  '자기비하',
  '열등',
  '죄책',
  '의존',
  '착함',
  '자유',
  '즉흥',
  '충동',
  '발랄',
  '장난',
  '호기심',
  '창의',
  '표현',
  '개방',
  '모험',
  '대담',
  '주도',
  '적극',
  '추진',
  '열정',
  '에너지',
  '강함',
  '카리스마',
  '리더',
  '설득',
  '협상',
  '현실도피',
  '몽상',
  '이상',
  '로맨',
  '감성',
  '풍부',
  '예술',
  '평온',
  '고요',
  '담담',
  '무덤덤',
  '담백',
  '솔직',
  '꾸밈없',
  '담대',
  '단순',
  '순박',
  '강인',
  '끈기',
  '인내',
  '책임',
  '성실',
  '근면',
  '꼼꼼',
  '완벽',
  '깔끔',
  '정리',
  '효율',
  '실용',
  '현실적',
  '따뜻함',
  '냉담',
  '거리',
  '방어',
  '폐쇄',
  '고립',
  '냉정함',
  '계산적',
  '이기',
  '우월',
  '자기중심',
  '제멋대로',
  '반항',
  '도전',
  '호인',
  '봉사',
  '헌신적',
  '보호',
  '간섭',
  '걱정',
  '엄마',
  '아버지',
  '컴퓨터',
  '기계',
  '논리',
  '데이터',
  '팩트',
  '객관',
  '실무',
  '노동',
  '성과',
  '경쟁',
  '승부',
  '승리',
  '패배',
  '회복',
  '회복력',
  '탄력',
  '성장',
  '학습',
  '개선',
  '조율',
  '중재',
  '화해',
  '평화',
  '갈등',
  '대립',
  '충돌',
  '긴장감',
  '스트레스',
  '압박',
  '여유',
  '느긋',
  '느슨',
  '방임',
  '무책임',
  '게으름',
  '미루기',
  '산만',
  '집중',
  '몰입',
  '완벽주의',
  '강박',
  '강박적',
  '깐깐',
  '까다로움',
  '섬세함',
  '세심',
  '배려심',
  '정서',
  '감정',
  '이성적',
  '감성적',
  '이중',
  '복합',
  '다층',
  '입체',
  '깊이',
  '얕음',
  '가벼움',
  '무거움',
  '진중',
  '묵직',
  '가볍',
  '쿨',
  '따뜻한',
  '차가움',
  '냉정한',
  '따스름',
  '맑음',
  '투명',
  '솔직함',
  '진실',
  '가식',
  '겉치레',
  '본심',
  '진심',
  '외유내강',
  '외강내유',
  '겉단단',
  '속여림',
  '인간미',
  '냉정미',
  '카리스마',
  '매력',
  '호감',
  '비호감',
  '불편',
  '편안',
  '안식',
  '안도',
  '긴장완화',
  '자신감',
  '자존',
  '자아',
  '주체',
  '주도성',
  '수동',
  '맡김',
  '의지',
  '의욕',
  '야망',
  '목표',
  '비전',
  '실행',
  '행동',
  '말',
  '침묵',
  '경청',
  '질문',
  '답변',
  '설명',
  '듣기',
  '말하기',
  '표현력',
  '침묵형',
  '말많음',
  '수다',
  '유머',
  '농담',
  '진지',
  '가벼운',
  '무거운',
  '진중한',
  '밝은',
  '어두운',
  '음울',
  '희망',
  '절망',
  '회의',
  '신뢰',
  '불신',
  '안정감',
  '불안정',
  '예측',
  '변덕',
  '일관',
  '변화',
  '고정',
  '유연함',
  '경직',
  '완고함',
  '타협',
  '양보',
  '고집',
  '주장',
  '굴복',
  '순종',
  '반항',
  '도전적',
  '순응적',
  '독립',
  '의존적',
  '자립',
  '연결',
  '고립감',
  '소속',
  '외로움',
  '함께',
  '혼자',
  '팀',
  '개인',
] as const;

/** 스타일 한 단어 + 근거 이고그램(CP·NP·A·FC·AC·곡선 등) */
export type PatternStyleTraitHit = {
  word: string;
  sources: string[];
  weight: number;
};

type TraitScoreMap = Map<string, PatternStyleTraitHit>;

const FORM_TRAITS: Record<string, readonly { word: string; weight: number }[]> = {
  잔소리형: [
    { word: '까칠', weight: 5 },
    { word: '잔소리', weight: 6 },
    { word: '엄격', weight: 4 },
  ],
  'CP 주도형': [
    { word: '엄격', weight: 4 },
    { word: '까칠', weight: 3 },
  ],
  호인형: [{ word: '따뜻', weight: 5 }],
  'NP 주도형': [
    { word: '따뜻', weight: 5 },
    { word: '돌봄', weight: 4 },
  ],
  컴퓨터형: [
    { word: '냉정', weight: 5 },
    { word: '이성적', weight: 4 },
  ],
  'A 주도형': [
    { word: '판단적', weight: 5 },
    { word: '냉정', weight: 3 },
  ],
  자유분방형: [
    { word: '자유', weight: 5 },
    { word: '즉흥', weight: 4 },
  ],
  'FC 주도형': [
    { word: '발랄', weight: 4 },
    { word: '자유', weight: 4 },
  ],
  자기비하형: [
    { word: '순응', weight: 5 },
    { word: '겸손', weight: 4 },
  ],
  'AC 주도형': [{ word: '맞춤', weight: 5 }],
};

const PEAK_TRAITS: Record<EgoScaleId, readonly { word: string; weight: number }[]> = {
  CP: [
    { word: '까칠', weight: 2 },
    { word: '엄격', weight: 2 },
  ],
  NP: [
    { word: '따뜻', weight: 2 },
    { word: '돌봄', weight: 2 },
  ],
  A: [
    { word: '냉정', weight: 2 },
    { word: '판단적', weight: 2 },
  ],
  FC: [
    { word: '자유', weight: 2 },
    { word: '즉흥', weight: 2 },
  ],
  AC: [
    { word: '순응', weight: 2 },
    { word: '겸손', weight: 2 },
  ],
};

const EXCESS_TRAITS: Record<EgoScaleId, readonly { word: string; weight: number }[]> = {
  CP: [
    { word: '까칠', weight: 4 },
    { word: '엄격', weight: 3 },
    { word: '통제', weight: 3 },
  ],
  NP: [
    { word: '돌봄', weight: 3 },
    { word: '간섭', weight: 3 },
  ],
  A: [{ word: '판단적', weight: 3 }],
  FC: [
    { word: '즉흥', weight: 3 },
    { word: '충동', weight: 3 },
  ],
  AC: [
    { word: '순응', weight: 3 },
    { word: '자기비하', weight: 4 },
  ],
};

const DEFICIT_TRAITS: Record<EgoScaleId, readonly { word: string; weight: number }[]> = {
  CP: [{ word: '느슨', weight: 3 }],
  NP: [{ word: '냉담', weight: 4 }],
  A: [{ word: '우유부단', weight: 2 }],
  FC: [
    { word: '위축', weight: 3 },
    { word: '닫힘', weight: 2 },
  ],
  AC: [{ word: '고집', weight: 2 }],
};

function stageOf(egogram: EgoOkScaleScore[], id: EgoScaleId): number {
  const raw = egogram.find((s) => s.id === id)?.raw ?? 0;
  return rawScoreToPlus243Tier(raw).stage;
}

function egoBandSource(id: EgoScaleId, band: 'excess' | 'deficit'): string {
  return band === 'excess' ? `${id} 과잉` : `${id} 결핍`;
}

function bumpTrait(map: TraitScoreMap, word: string, source: string, weight: number): void {
  if (weight <= 0) return;
  const hit = map.get(word);
  if (hit) {
    hit.weight += weight;
    if (!hit.sources.includes(source)) hit.sources.push(source);
  } else {
    map.set(word, { word, sources: [source], weight });
  }
}

function applyContourTraits(map: TraitScoreMap, contourKey: string, contourLabel: string): void {
  const curve = `${contourLabel} 곡선`;
  switch (contourKey) {
    case 'M':
      bumpTrait(map, '명랑', curve, 5);
      bumpTrait(map, '명랑', 'A', 2);
      bumpTrait(map, '낙관', curve, 4);
      bumpTrait(map, '판단적', 'A', 4);
      bumpTrait(map, '판단적', curve, 2);
      break;
    case 'N':
      bumpTrait(map, '우유부단', curve, 6);
      bumpTrait(map, '우유부단', 'NP', 2);
      bumpTrait(map, '우유부단', 'CP', 2);
      bumpTrait(map, '신중', curve, 4);
      bumpTrait(map, '신중', 'A', 3);
      bumpTrait(map, '신중', 'NP', 2);
      bumpTrait(map, '배려', 'NP', 3);
      break;
    case 'inverted-N':
      bumpTrait(map, '주도', curve, 5);
      bumpTrait(map, '주도', 'FC', 3);
      bumpTrait(map, '즉흥', 'FC', 4);
      bumpTrait(map, '감정적', 'FC', 3);
      bumpTrait(map, '추진', 'CP', 2);
      break;
    case 'V':
      bumpTrait(map, '역동', curve, 5);
      bumpTrait(map, '역동', 'FC', 2);
      bumpTrait(map, '역동', 'CP', 2);
      bumpTrait(map, '개방', 'FC', 3);
      bumpTrait(map, '맞춤', 'AC', 2);
      break;
    case '역V형':
      bumpTrait(map, '냉정', curve, 5);
      bumpTrait(map, '냉정', 'A', 4);
      bumpTrait(map, '판단적', 'A', 5);
      bumpTrait(map, '담담', curve, 3);
      break;
    case 'flat':
      bumpTrait(map, '균형', curve, 5);
      bumpTrait(map, '균형', 'CP', 1);
      bumpTrait(map, '균형', 'NP', 1);
      bumpTrait(map, '균형', 'A', 1);
      bumpTrait(map, '균형', 'FC', 1);
      bumpTrait(map, '균형', 'AC', 1);
      bumpTrait(map, '담담', curve, 3);
      break;
    default:
      bumpTrait(map, '복합', curve, 3);
      bumpTrait(map, '입체', 'CP', 1);
      bumpTrait(map, '입체', 'NP', 1);
      bumpTrait(map, '입체', 'A', 1);
      bumpTrait(map, '입체', 'FC', 1);
      bumpTrait(map, '입체', 'AC', 1);
      break;
  }
}

function applyBasicPatternNameTraits(map: TraitScoreMap, basicPattern: string): void {
  const name = basicPattern.trim();
  if (!name || name === '—') return;
  const src = `44형 ${name}`;
  if (/우유|N형/.test(name)) {
    bumpTrait(map, '우유부단', src, 5);
    bumpTrait(map, '신중', src, 3);
  }
  if (/명랑|낙관|M형/.test(name)) {
    bumpTrait(map, '명랑', src, 5);
    bumpTrait(map, '낙관', src, 4);
  }
  if (/염세|W형/.test(name)) {
    bumpTrait(map, '염세', src, 5);
    bumpTrait(map, '억압', src, 4);
  }
  if (/잔소리|CP/.test(name)) {
    bumpTrait(map, '잔소리', src, 5);
    bumpTrait(map, '까칠', src, 4);
  }
  if (/호인|NP/.test(name)) bumpTrait(map, '따뜻', src, 4);
  if (/컴퓨터|A주도/.test(name)) bumpTrait(map, '냉정', src, 4);
  if (/자유|FC/.test(name)) bumpTrait(map, '자유', src, 4);
  if (/자기.?비하|AC/.test(name)) bumpTrait(map, '자기비하', src, 4);
  if (/하이 파워|역N/.test(name)) bumpTrait(map, '주도', src, 5);
  if (/역V|산형/.test(name)) bumpTrait(map, '판단적', src, 4);
  if (/느슨|CP결핍/.test(name)) bumpTrait(map, '느슨', src, 4);
  if (/냉정한|NP결핍/.test(name)) bumpTrait(map, '냉담', src, 4);
}

function pickTopTraits(map: TraitScoreMap, count: number): PatternStyleTraitHit[] {
  return Array.from(map.values())
    .sort((a, b) => b.weight - a.weight || a.word.localeCompare(b.word, 'ko'))
    .slice(0, count);
}

function traitWithGloss(hit: PatternStyleTraitHit): string {
  const src = hit.sources.join('·');
  return `${hit.word}(${src})`;
}

function formatPatternStyleSentence(traits: PatternStyleTraitHit[]): string {
  if (!traits.length) {
    return '전체적으로 균형(CP·NP·A·FC·AC)한 스타일의 사람입니다.';
  }
  if (traits.length === 1) {
    return `전체적으로 ${traitWithGloss(traits[0]!)}한 스타일의 사람입니다.`;
  }
  const [first, second] = traits;
  return `전체적으로 ${traitWithGloss(first!)}하고 ${traitWithGloss(second!)}한 스타일의 사람입니다.`;
}

export function buildPatternStyleTraits(
  egogram: readonly EgoOkScaleScore[],
  scales: readonly CounselScaleRow[],
  basicPattern = '',
): PatternStyleTraitHit[] {
  const map: TraitScoreMap = new Map();
  const eg = [...egogram];
  const contourLabel = egogramContourShortLabel(eg);
  const kind = classifyEgogramContour(eg);
  const contourKey = contourLabel === '역V형' ? '역V형' : kind;
  applyContourTraits(map, contourKey, contourLabel);

  const peak = [...eg].sort((a, b) => b.raw - a.raw)[0]!;
  const formLabel = resolveEgogramFormLabel(eg, peak, basicPattern);
  for (const row of FORM_TRAITS[formLabel] ?? []) {
    bumpTrait(map, row.word, formLabel, row.weight);
  }
  if (formLabel.includes('잔소리')) {
    bumpTrait(map, '까칠', 'CP 과잉', 2);
  }

  for (const row of PEAK_TRAITS[peak.id] ?? []) {
    bumpTrait(map, row.word, `${peak.id} 주력`, row.weight);
  }

  applyBasicPatternNameTraits(map, basicPattern);

  const allUrgent = scales.length >= 5 && scales.every((row) => isUrgentRaiseStage(row.stage));
  const allDeficit = scales.length >= 5 && scales.every((row) => isDeficitStage(row.stage));
  const allExcess = scales.length >= 5 && scales.every((row) => isExcessStage(row.stage));
  if (allUrgent) {
    bumpTrait(map, '위축', 'CP·NP·A·FC·AC 결핍', 7);
    bumpTrait(map, '무기력', 'CP·NP·A·FC·AC 결핍', 5);
  } else if (allDeficit) {
    bumpTrait(map, '위축', '전체 결핍', 6);
    bumpTrait(map, '부족', '전체 결핍', 4);
  } else if (allExcess) {
    bumpTrait(map, '과한', '전체 과잉', 6);
    bumpTrait(map, '압박', '전체 과잉', 4);
  }

  for (const id of EGO_SCALE_PATTERN_ORDER) {
    const stage = stageOf(eg, id);
    const band = plus243StageBand(stage as Plus243Stage);
    if (band === 'excess') {
      const src = egoBandSource(id, 'excess');
      for (const row of EXCESS_TRAITS[id] ?? []) {
        bumpTrait(map, row.word, src, row.weight);
      }
    } else if (band === 'deficit') {
      const src = egoBandSource(id, 'deficit');
      for (const row of DEFICIT_TRAITS[id] ?? []) {
        bumpTrait(map, row.word, src, row.weight);
      }
    }
  }

  const top = pickTopTraits(map, 2);
  if (!top.length) {
    return [{ word: '균형', sources: ['CP', 'NP', 'A', 'FC', 'AC'], weight: 1 }];
  }
  return top;
}

/**
 * 그래프·243+·형태명을 모아 스타일 한 줄 도입 문장 생성.
 * 예: "전체적으로 우유부단(N형 곡선·NP)하고 신중(A·NP)한 스타일의 사람입니다."
 */
export function buildPatternStyleOpening(
  egogram: readonly EgoOkScaleScore[],
  scales: readonly CounselScaleRow[],
  basicPattern = '',
): string {
  return formatPatternStyleSentence(buildPatternStyleTraits(egogram, scales, basicPattern));
}