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

const CONTOUR_PHRASES: Record<string, readonly string[]> = {
  M: ['명랑·판단적인', '낙관적이고 이성적인', '해맑고 조율하는', '밝고 계획적인'],
  N: ['우유부단하고 신중한', '규범과 돌봄이 큰', '양가적이고 따뜻한', '신중하고 배려하는'],
  'inverted-N': ['추진력 있고 감정적인', '자유롭고 주도적인', '하이파워·표현형의', '적극적이고 즉흥적인'],
  V: ['양끝이 살아 있는', '다재다능하고 역동적인', '넓고 개방적인', '활기·맞춤이 함께 있는'],
  역V형: ['산형·판단 중심의', '담담하고 냉정한', '이성만 도드라진', '조용히 정리하는'],
  flat: ['평탄하고 고른', '균형 잡힌', '치우침 적은', '담담하고 안정적인'],
  mixed: ['복합적이고 입체적인', '여러 색이 섞인', '단정하기 어려운', '다층적인'],
};

const SCALE_PEAK_PHRASES: Record<EgoScaleId, readonly string[]> = {
  CP: ['까칠·원칙적인', '엄격하고 잔소리기 쉬운', '규율과 통제가 큰', '비판적이고 단호한'],
  NP: ['따뜻·돌봄형의', '다정하고 헌신적인', '호인·배려형의', '포근하고 격려하는'],
  A: ['냉정·이성적인', '판단과 계획형의', '컴퓨터형에 가까운', '차분하고 분석적인'],
  FC: ['자유·즉흥적인', '발랄하고 표현적인', '창의·모험형의', '유쾌하고 개방적인'],
  AC: ['순응·맞춤형의', '겸손하고 협조적인', '착하고 경청하는', '내성·배려형의'],
};

const FORM_LABEL_PHRASES: Record<string, readonly string[]> = {
  잔소리형: ['까칠·잔소리기 쉬운', '엄격하고 통제적인', '규율이 앞서는'],
  'CP 주도형': ['원칙·책임이 앞서는', '까칠하고 단호한'],
  호인형: ['따뜻하고 헌신적인', '돌봄이 앞서는'],
  'NP 주도형': ['다정·호인형의', '배려가 큰'],
  컴퓨터형: ['냉정·이성적인', '판단이 앞서는'],
  'A 주도형': ['계획·분석형의', '냉철한'],
  자유분방형: ['자유롭고 즉흥적인', '발랄·표현형의'],
  'FC 주도형': ['유쾌하고 개방적인'],
  자기비하형: ['자기비하·순응적인', '겸손하고 위축되기 쉬운'],
  'AC 주도형': ['맞춤·협조형의'],
  염세형: ['염세·우울하기 쉬운', '억압·긴장이 큰'],
  '명랑 낙관형': ['명랑·낙관적인', '밝고 유연한'],
  '우유 부단형': ['우유부단·신중한', '양가적인'],
  '하이 파워형': ['주도·추진형의', '감정 표현이 큰'],
  느슨한형: ['느슨하고 여유로운', '규율이 약한'],
  냉정한형: ['냉담·거리두는', '돌봄이 적은'],
  '현실 무시형': ['몽상·즉흥적인', '현실 감각이 약한'],
  자폐자형: ['위축·폐쇄적인', '표현이 적은'],
  제멋대로형: ['제멋대로·자기중심적인', '협조가 약한'],
};

function stageOf(egogram: EgoOkScaleScore[], id: EgoScaleId): number {
  const raw = egogram.find((s) => s.id === id)?.raw ?? 0;
  return rawScoreToPlus243Tier(raw).stage;
}

function scorePhrase(
  phrase: string,
  weight: number,
  scores: Map<string, number>,
): void {
  scores.set(phrase, (scores.get(phrase) ?? 0) + weight);
}

function pickTopPhrase(scores: Map<string, number>, fallback: string): string {
  const sorted = Array.from(scores.entries()).sort((a, b) => b[1] - a[1]);
  return sorted[0]?.[0] ?? fallback;
}

/**
 * 그래프·243+·형태명을 모아 스타일 한 줄 도입 문장 생성.
 * 예: "전체적으로 명랑·판단적인 스타일의 사람입니다."
 */
export function buildPatternStyleOpening(
  egogram: readonly EgoOkScaleScore[],
  scales: readonly CounselScaleRow[],
  basicPattern = '',
): string {
  const scores = new Map<string, number>();
  const eg = [...egogram];
  const contourLabel = egogramContourShortLabel(eg);
  const kind = classifyEgogramContour(eg);
  const contourKey = contourLabel === '역V형' ? '역V형' : kind;
  for (const p of CONTOUR_PHRASES[contourKey] ?? CONTOUR_PHRASES.mixed) {
    scorePhrase(p, 3, scores);
  }

  const peak = [...eg].sort((a, b) => b.raw - a.raw)[0]!;
  const formLabel = resolveEgogramFormLabel(eg, peak, basicPattern);
  for (const p of FORM_LABEL_PHRASES[formLabel] ?? []) {
    scorePhrase(p, 5, scores);
  }
  if (formLabel.includes('잔소리')) {
    scorePhrase('까칠·잔소리기 쉬운', 6, scores);
  }

  for (const p of SCALE_PEAK_PHRASES[peak.id] ?? []) {
    scorePhrase(p, 2, scores);
  }

  const allUrgent = scales.length >= 5 && scales.every((row) => isUrgentRaiseStage(row.stage));
  const allDeficit = scales.length >= 5 && scales.every((row) => isDeficitStage(row.stage));
  const allExcess = scales.length >= 5 && scales.every((row) => isExcessStage(row.stage));
  if (allUrgent) {
    scorePhrase('위축·무기력하기 쉬운', 7, scores);
    scorePhrase('에너지가 낮은', 5, scores);
  } else if (allDeficit) {
    scorePhrase('부족·위축되기 쉬운', 6, scores);
    scorePhrase('키움이 필요한', 4, scores);
  } else if (allExcess) {
    scorePhrase('과한·압박감 있는', 6, scores);
    scorePhrase('조절이 필요한', 4, scores);
  }

  for (const id of EGO_SCALE_PATTERN_ORDER) {
    const stage = stageOf(eg, id);
    const band = plus243StageBand(stage as Plus243Stage);
    if (band === 'excess') {
      const excessPhrases: Record<EgoScaleId, string> = {
        CP: '까칠·통제적인',
        NP: '과한 돌봄·간섭형의',
        A: '머리로만 앞서는',
        FC: '충동·즉흥적인',
        AC: '과한 맞춤·자기비하형의',
      };
      scorePhrase(excessPhrases[id], 4, scores);
    } else if (band === 'deficit') {
      const deficitPhrases: Record<EgoScaleId, string> = {
        CP: '규율·느슨한',
        NP: '냉담·거리두는',
        A: '판단·현실감각 약한',
        FC: '위축·표현 적은',
        AC: '협조·경청 약한',
      };
      scorePhrase(deficitPhrases[id], 3, scores);
    }
  }

  const phrase = pickTopPhrase(scores, '균형 잡힌');
  return `전체적으로 ${phrase} 스타일의 사람입니다.`;
}