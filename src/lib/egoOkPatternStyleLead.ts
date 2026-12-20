import type { EgoOkScaleScore } from '@/lib/egoOkScoring';
import type { CounselScaleRow } from '@/lib/egoOkPlus243CounselBrief';
import { formatPattern44DisplayName } from '@/lib/egoOkPattern44Match';
import {
  buildPatternFormOpeningDetailParen,
  shouldAppendPatternFormOpeningDetail,
  type PatternFormOpeningDetailInput,
} from '@/lib/egoOkPatternFormOpeningDetail';
import { egogramContourShortLabel } from '@/lib/egoOkEgogramContour';
import { resolveEgogramFormLabel } from '@/lib/egoOkFormPattern';
import {
  type PatternStyleTraitHit,
  pickSalientStyleTraits,
  scorePatternStyleTraits,
} from '@/lib/egoOkPatternStyleRules';

export type { PatternStyleTraitHit } from '@/lib/egoOkPatternStyleRules';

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

function traitWithGloss(hit: PatternStyleTraitHit): string {
  const src = hit.sources.join('·');
  return `${hit.word}(${src})`;
}

function formatPatternStyleSentence(traits: PatternStyleTraitHit[]): string {
  if (!traits.length) {
    return '전체적으로 균형(CP·NP·A·FC·AC 권장)한 스타일의 사람입니다.';
  }
  if (traits.length === 1) {
    return `전체적으로 ${traitWithGloss(traits[0]!)}한 스타일의 사람입니다.`;
  }
  if (traits.length === 2) {
    const [first, second] = traits;
    return `전체적으로 ${traitWithGloss(first!)}하고 ${traitWithGloss(second!)}한 스타일의 사람입니다.`;
  }
  const [a, b, c] = traits;
  return `전체적으로 ${traitWithGloss(a!)}하고 ${traitWithGloss(b!)}하며 ${traitWithGloss(c!)}한 스타일의 사람입니다.`;
}

/** 243+ 1~9단계·자아 쌍 규칙으로 후보를 매기고, 상위 2~3개만 반환 */
export function buildPatternStyleTraits(
  egogram: readonly EgoOkScaleScore[],
  _scales?: readonly CounselScaleRow[],
  _basicPattern = '',
): PatternStyleTraitHit[] {
  return pickSalientStyleTraits(scorePatternStyleTraits(egogram), 3);
}

/** 전체 후보 목록 (디버그·문서용) */
export function listScoredPatternStyleTraits(egogram: readonly EgoOkScaleScore[]): PatternStyleTraitHit[] {
  return scorePatternStyleTraits(egogram);
}

/** 44형·잔소리형 등 화면 형태명 (243+ 뱅크 basicPattern + resolveEgogramFormLabel) */
export function resolvePatternFormDisplayName(
  egogram: readonly EgoOkScaleScore[],
  basicPattern = '',
): string {
  const eg = [...egogram];
  const peak = [...eg].sort((a, b) => b.raw - a.raw)[0]!;
  const form = resolveEgogramFormLabel(eg, peak, basicPattern).trim();
  if (form === '잔소리형') return form;
  const bank = basicPattern.trim();
  if (bank && bank !== '—') return formatPattern44DisplayName(bank, eg);
  if (form && form !== '—') return form;
  const contour = egogramContourShortLabel(eg).trim();
  return contour && contour !== '복합형' ? contour : '';
}

/** 종합 해석 패턴 한줄 — 44가지 유형 형태명 우선 */
export function buildPatternFormTypeOpening(
  egogram: readonly EgoOkScaleScore[],
  basicPattern = '',
  detail?: PatternFormOpeningDetailInput,
): string {
  const name = resolvePatternFormDisplayName(egogram, basicPattern);
  if (!name) return '';
  const base = `전체적으로 ${name} 형태의 사람입니다.`;
  if (!detail || !shouldAppendPatternFormOpeningDetail(egogram, basicPattern)) return base;
  const paren = buildPatternFormOpeningDetailParen(egogram, detail);
  return paren ? `${base} (${paren})` : base;
}

/** 형태명이 없을 때만 243+ 성격 단어(괄호 근거) 한줄 */
export function buildPatternStyleTraitOpening(
  egogram: readonly EgoOkScaleScore[],
  scales?: readonly CounselScaleRow[],
  basicPattern = '',
): string {
  return formatPatternStyleSentence(buildPatternStyleTraits(egogram, scales, basicPattern));
}

export function buildPatternStyleOpening(
  egogram: readonly EgoOkScaleScore[],
  scales?: readonly CounselScaleRow[],
  basicPattern = '',
  detail?: PatternFormOpeningDetailInput,
): string {
  const formLine = buildPatternFormTypeOpening(egogram, basicPattern, detail);
  if (formLine) return formLine;
  return buildPatternStyleTraitOpening(egogram, scales, basicPattern);
}

export type { PatternFormOpeningDetailInput } from '@/lib/egoOkPatternFormOpeningDetail';
