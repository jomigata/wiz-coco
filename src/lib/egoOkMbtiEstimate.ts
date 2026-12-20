/**
 * 99문항 Ego-OK 검사 기반 MBTI 4지표(E/I · S/N · T/F · J/P) 가중 추정 수식
 *
 * 1차(정밀): 99문항 중 타당도 9문항을 제외한 본문항 응답(1~5점, 중심화 z = pts - 3 ∈ [-2, +2])에
 *           축별 1:1 균형 가중치를 적용해 4지표 퍼센트·우세 글자·4글자 유형을 산출한다.
 * 2차(폴백): 원본 응답이 없는 저장 리포트에서는 14개 세부 척도
 *           (CP±, NP±, A±, FC±, AC±, U+, U-, I+, I-) 정규화 가중식으로 동일 형식을 산출한다.
 */
import type { EgoOkOkScore, EgoOkReport, EgoOkScaleScore, EgoScaleId, OkScaleId } from '@/lib/egoOkScoring';

export type MbtiAxisId = 'EI' | 'SN' | 'TF' | 'JP';
export type MbtiLetter = 'E' | 'I' | 'S' | 'N' | 'T' | 'F' | 'J' | 'P';
export type MbtiAxisStrength = 'clear' | 'moderate' | 'borderline';

export type EgoOkMbtiAxisResult = {
  axis: MbtiAxisId;
  leftLetter: MbtiLetter;
  rightLetter: MbtiLetter;
  /** 왼쪽 글자(E/S/T/J) 비율 (1~99%) */
  leftPercent: number;
  /** 오른쪽 글자(I/N/F/P) 비율 (1~99%, left + right = 100) */
  rightPercent: number;
  /** 우세 글자 */
  dominant: MbtiLetter;
  /** 우세 글자 비율 (50~99%) */
  dominantPercent: number;
  /** 뚜렷(≥65%) · 보통(56~64%) · 경계(50~55%) */
  strength: MbtiAxisStrength;
  /** 정규화 원지수 (-1 ~ +1, 양수=왼쪽, 음수=오른쪽) */
  normalizedIndex: number;
};

export type EgoOkMbtiEstimate = {
  /** 추정 4글자 유형 (예: ISTJ, ENFP) */
  type: string;
  /** 4지표 상세 결과 (EI, SN, TF, JP 순서) */
  axes: [EgoOkMbtiAxisResult, EgoOkMbtiAxisResult, EgoOkMbtiAxisResult, EgoOkMbtiAxisResult];
  /** 괄호 표기용 요약 (예: I62·S58·T71·J65) */
  compactScoreCaption: string;
  /** 산출 근거: 99문항 직접 가중('items99') 또는 14개 세부 척도 폴백('subscales14') */
  source: 'items99' | 'subscales14';
};

export type MbtiItemWeight = {
  /** 문항 번호 (1~99, answers 키는 String(no - 1)) */
  no: number;
  /** 양수 = 왼쪽 글자(E/S/T/J), 음수 = 오른쪽 글자(I/N/F/P) */
  weight: number;
};

/**
 * 99문항 개별 문항 가중치 매트릭스 (각 축 양/음 가중치 합 ~1:1 대칭 균형)
 * - 타당도 문항(9, 15, 26, 38, 48, 58, 68, 78, 88)은 제외
 */
export const EGO_OK_MBTI_ITEM_WEIGHTS: Record<MbtiAxisId, readonly MbtiItemWeight[]> = {
  // E(+) vs I(−) — +9.2 vs -8.5
  EI: [
    { no: 7, weight: 1.5 }, // 사람들과 어울릴 때 속마음 감추기보다 편히 웃고 즐김 (fc_positive)
    { no: 73, weight: 1.5 }, // 즐거운 자리에선 분위기에 맞춰 밝고 유쾌하게 (fc_positive)
    { no: 85, weight: 1.5 }, // 사람들 앞에 서면 긴장 않고 자연스럽게 말함 (i_plus)
    { no: 33, weight: 0.8 }, // 새로운 것을 보면 호기심이 들어 직접 시도 (fc_positive)
    { no: 37, weight: 0.8 }, // 새로운 일이 생기면 망설이지 않고 밀고 나감 (i_plus)
    { no: 34, weight: 0.7 }, // 함께 일하는 자리에서 흐름과 속도를 이끔 (cp_negative)
    { no: 43, weight: 0.6 }, // 힘들어하는 사람을 보면 도움을 제안 (np_positive)
    { no: 63, weight: 0.6 }, // 노력하는 동료에게 따뜻하게 말로 격려 (np_positive)
    { no: 77, weight: 0.6 }, // 주변 사람들과 대체로 좋은 관계 유지 (u_plus)
    { no: 86, weight: 0.6 }, // 조용한 자리에서 가볍게 행동 (fc_negative)
    { no: 79, weight: -1.8 }, // 사람들과 있으면 부담스러워 혼자 시간 선호 (i_minus)
    { no: 36, weight: -1.3 }, // 서운한 일이 있어도 겉으로 말하지 않고 담아둠 (ac_negative)
    { no: 6, weight: -1.1 }, // 주변 시선이 신경 쓰여 사소한 행동도 조심 (ac_negative)
    { no: 59, weight: -0.9 }, // 실패가 두려워 새로운 도전에 선뜻 못 나섬 (i_minus)
    { no: 69, weight: -0.8 }, // 지나간 말이나 행동을 자책하며 되돌아봄 (i_minus)
    { no: 76, weight: -0.8 }, // 마음에 안 들어도 앞에서 평소처럼 억제 (ac_negative)
    { no: 42, weight: -0.7 }, // 농담이나 감정 표현 줄이고 사실 위주 (a_negative)
    { no: 60, weight: -0.6 }, // 생각·가치관 다르면 마음을 닫음 (u_minus)
    { no: 90, weight: -0.5 }, // 중요한 일은 맡기기보다 직접 처리 (u_minus)
  ],

  // S(+) vs N(−) — +9.8 vs -9.6
  SN: [
    { no: 51, weight: 1.6 }, // 막연한 기대보다 지금 벌어진 사실부터 짚음 (a_positive)
    { no: 2, weight: 1.5 }, // 정해진 절차와 기준을 그대로 맞춤 (a_negative)
    { no: 31, weight: 1.4 }, // 느낌보다 사실과 근거를 먼저 따져 봄 (a_positive)
    { no: 62, weight: 1.1 }, // 미심쩍은 말을 들으면 끝까지 사실과 근거 확인 (a_negative)
    { no: 64, weight: 1.0 }, // 남이 보지 않아도 공공 질서와 규칙 지킴 (cp_positive)
    { no: 54, weight: 1.0 }, // 상식에 어긋나는 행동에 거부감 (cp_negative)
    { no: 84, weight: 0.8 }, // 말과 행동에서 기본 예의 지킴 (cp_positive)
    { no: 91, weight: 0.8 }, // 새 일이 생기면 순서와 계획을 정리 (a_positive)
    { no: 81, weight: 0.6 }, // 함께 정한 일이면 그대로 따름 (ac_positive)
    { no: 53, weight: -2.0 }, // 앞뒤 따지기보다 직감으로 먼저 상황을 읽음 (fc_positive)
    { no: 99, weight: -2.0 }, // 일이나 취미에서 색다른 아이디어가 자주 떠오름 (fc_positive)
    { no: 33, weight: -1.6 }, // 새로운 것을 보면 호기심이 들어 직접 시도 (fc_positive)
    { no: 23, weight: -0.9 }, // 현실에 안주하지 않고 더 높은 목표 추구 (cp_positive)
    { no: 28, weight: -0.9 }, // 눈치·규칙보다 내 방식 먼저 택함 (fc_negative)
    { no: 46, weight: -0.9 }, // 마음에 꽂히면 뒷일 생각 없이 일단 행동 (fc_negative)
    { no: 37, weight: -0.7 }, // 새로운 일이 생기면 망설이지 않고 밀고 나감 (i_plus)
    { no: 5, weight: -0.6 }, // 서로 생각이 다를 수 있다고 관점 개방 (u_plus)
  ],

  // T(+) vs F(−) — +12.1 vs -12.3
  TF: [
    { no: 82, weight: 1.8 }, // 위로보다 원인과 대책부터 말함 (a_negative)
    { no: 11, weight: 1.6 }, // 감정보다 차분하고 이성적으로 대처 (a_positive)
    { no: 31, weight: 1.4 }, // 느낌보다 사실과 근거를 먼저 따짐 (a_positive)
    { no: 22, weight: 1.4 }, // 손해와 이익을 철저히 따져봄 (a_negative)
    { no: 42, weight: 1.3 }, // 감정 표현 줄이고 사실과 내용 위주 (a_negative)
    { no: 70, weight: 1.1 }, // 잘한 점보다 고칠 점을 먼저 말함 (u_minus)
    { no: 14, weight: 1.0 }, // 쓴소리나 지적을 쉽게 함 (cp_negative)
    { no: 30, weight: 0.9 }, // 본인 탓이라 생각해 스스로 해결하게 둠 (u_minus)
    { no: 71, weight: 0.9 }, // 걱정보다 실행할 대안부터 찾음 (a_positive)
    { no: 4, weight: 0.7 }, // 의견 갈릴 때 내가 맞다고 끝까지 주장 (cp_negative)
    { no: 21, weight: -1.6 }, // 상대 말에 귀 기울이고 마음을 헤아림 (np_positive)
    { no: 52, weight: -1.5 }, // 주변 사람 고민을 내 일처럼 끌어안음 (np_negative)
    { no: 43, weight: -1.4 }, // 힘들어하는 사람에게 도움 제안·함께 찾음 (np_positive)
    { no: 63, weight: -1.4 }, // 노력하는 동료에게 따뜻하게 격려 (np_positive)
    { no: 83, weight: -1.4 }, // 실수를 탓하기보다 그때 상황을 이해 (np_positive)
    { no: 1, weight: -1.2 }, // 단점보다 장점을 먼저 칭찬 (np_positive)
    { no: 47, weight: -1.2 }, // 실패해도 비난 않고 따뜻하게 격려 (u_plus)
    { no: 27, weight: -1.0 }, // 남이 잘되면 내 일처럼 기분이 좋아짐 (u_plus)
    { no: 92, weight: -0.9 }, // 부탁받으면 힘들어도 쉽게 거절 못함 (np_negative)
    { no: 94, weight: -0.7 }, // 남에게 불편 없도록 주위를 살핌 (ac_positive)
  ],

  // J(+) vs P(−) — +11.4 vs -11.4
  JP: [
    { no: 91, weight: 1.8 }, // 새 일이 생기면 먼저 순서와 계획을 정리 (a_positive)
    { no: 2, weight: 1.5 }, // 정해진 절차와 기준을 그대로 맞춤 (a_negative)
    { no: 95, weight: 1.5 }, // 힘들어도 책임 느끼며 끝까지 해냄 (cp_positive)
    { no: 64, weight: 1.3 }, // 공공 질서와 규칙을 지킴 (cp_positive)
    { no: 10, weight: 1.1 }, // 사소한 실수·약속 어김 쉽게 못 넘김 (u_minus)
    { no: 23, weight: 1.0 }, // 더 높은 목표를 향해 꾸준히 노력 (cp_positive)
    { no: 34, weight: 0.9 }, // 함께 일할 때 흐름과 속도를 이끔 (cp_negative)
    { no: 84, weight: 0.8 }, // 아무리 바빠도 기본 예의 지킴 (cp_positive)
    { no: 71, weight: 0.8 }, // 걱정보다 실행할 대안부터 찾음 (a_positive)
    { no: 98, weight: 0.7 }, // 잘 안 풀려도 포기 않고 다시 시도 (i_plus)
    { no: 17, weight: -2.0 }, // 해야 할 일도 기분에 따라 미루거나 바꿈 (fc_negative)
    { no: 46, weight: -1.9 }, // 마음에 꽂히면 뒷일 생각 없이 일단 행동 (fc_negative)
    { no: 28, weight: -1.7 }, // 눈치·규칙보다 내가 편한 방식 먼저 택함 (fc_negative)
    { no: 53, weight: -1.3 }, // 앞뒤 따지기보다 직감으로 먼저 읽음 (fc_positive)
    { no: 86, weight: -1.1 }, // 조용·진지한 자리에서 가볍게 행동 (fc_negative)
    { no: 97, weight: -1.1 }, // 결정할 때 쉽게 결론을 못 냄 (i_minus)
    { no: 33, weight: -0.9 }, // 새로운 것을 보면 호기심에 시도 (fc_positive)
    { no: 66, weight: -0.8 }, // 기분 헤아리기보다 내 감정대로 행동 (fc_negative)
    { no: 57, weight: -0.6 }, // 단점도 고치기보다 그대로 수용 (u_plus)
  ],
};

const AXIS_LETTERS: Record<MbtiAxisId, [MbtiLetter, MbtiLetter]> = {
  EI: ['E', 'I'],
  SN: ['S', 'N'],
  TF: ['T', 'F'],
  JP: ['J', 'P'],
};

const AXIS_ORDER: readonly MbtiAxisId[] = ['EI', 'SN', 'TF', 'JP'];

function normalizeItemPoints(rawAnswer: number | undefined): number {
  if (typeof rawAnswer !== 'number' || !Number.isFinite(rawAnswer)) return 3;
  const v = Math.round(rawAnswer);
  if (v >= 6) return 5;
  if (v <= 0) return 1;
  return Math.min(5, Math.max(1, v));
}

function classifyStrength(dominantPercent: number): MbtiAxisStrength {
  if (dominantPercent >= 65) return 'clear';
  if (dominantPercent >= 56) return 'moderate';
  return 'borderline';
}

function buildAxisResult(axis: MbtiAxisId, normalizedIndex: number): EgoOkMbtiAxisResult {
  const clampedIdx = Math.max(-1, Math.min(1, normalizedIndex));
  const [leftLetter, rightLetter] = AXIS_LETTERS[axis];
  const rawLeft = Math.round(50 + clampedIdx * 50);
  const leftPercent = Math.min(99, Math.max(1, rawLeft));
  const rightPercent = 100 - leftPercent;
  const dominant = leftPercent >= rightPercent ? leftLetter : rightLetter;
  const dominantPercent = Math.max(leftPercent, rightPercent);

  return {
    axis,
    leftLetter,
    rightLetter,
    leftPercent,
    rightPercent,
    dominant,
    dominantPercent,
    strength: classifyStrength(dominantPercent),
    normalizedIndex: Number(clampedIdx.toFixed(4)),
  };
}

function finalizeEstimate(
  axes: [EgoOkMbtiAxisResult, EgoOkMbtiAxisResult, EgoOkMbtiAxisResult, EgoOkMbtiAxisResult],
  source: 'items99' | 'subscales14',
): EgoOkMbtiEstimate {
  const type = axes.map((a) => a.dominant).join('');
  const compactScoreCaption = axes.map((a) => `${a.dominant}${a.dominantPercent}`).join('·');
  return {
    type,
    axes,
    compactScoreCaption,
    source,
  };
}

/**
 * 1차 정밀 모드: 99문항 원본 응답(answers: Record<string, number>, 0-indexed '0'..'98') 기반 MBTI 추정
 */
export function estimateMbtiFromEgoOkAnswers(
  answers: Record<string, number>,
): EgoOkMbtiEstimate {
  const results = AXIS_ORDER.map((axis) => {
    const entries = EGO_OK_MBTI_ITEM_WEIGHTS[axis];
    let weightedSum = 0;
    let maxAbsSum = 0;
    for (const item of entries) {
      const idxKey = String(item.no - 1);
      const pts = normalizeItemPoints(answers[idxKey]);
      const centered = pts - 3; // -2 ~ +2
      weightedSum += item.weight * centered;
      maxAbsSum += Math.abs(item.weight) * 2;
    }
    const normalized = maxAbsSum > 0 ? weightedSum / maxAbsSum : 0;
    return buildAxisResult(axis, normalized);
  }) as [EgoOkMbtiAxisResult, EgoOkMbtiAxisResult, EgoOkMbtiAxisResult, EgoOkMbtiAxisResult];

  return finalizeEstimate(results, 'items99');
}

/**
 * 2차 호환 폴백 모드: 14개 세부 척도(이고 긍·부 10종 + 오케이 4종) 기반 MBTI 추정
 * - 원본 응답(answers)이 없는 저장 리포트에서도 일관된 결과를 산출한다.
 */
export function estimateMbtiFromEgoOkReport(
  report: Pick<EgoOkReport, 'egogram' | 'okgram'>,
): EgoOkMbtiEstimate {
  const egoMap = Object.fromEntries(report.egogram.map((s) => [s.id, s])) as Partial<
    Record<EgoScaleId, EgoOkScaleScore>
  >;
  const okMap = Object.fromEntries(report.okgram.map((s) => [s.id, s])) as Partial<
    Record<OkScaleId, EgoOkOkScore>
  >;

  // 각 긍정·부정 소척도는 5문항(5~25, 중앙 15, 반폭 10) → [-1, +1]
  const egoPos = (id: EgoScaleId) => ((egoMap[id]?.positiveRaw ?? 15) - 15) / 10;
  const egoNeg = (id: EgoScaleId) => ((egoMap[id]?.negativeRaw ?? 15) - 15) / 10;
  // 각 오케이 척도는 10문항(10~50, 중앙 30, 반폭 20) → [-1, +1]
  const okVal = (id: OkScaleId) => ((okMap[id]?.raw ?? 30) - 30) / 20;

  const eiNum =
    1.3 * egoPos('FC') +
    0.5 * egoNeg('FC') +
    0.6 * egoPos('NP') +
    0.9 * okVal('I+') +
    0.4 * okVal('U+') -
    (1.4 * okVal('I-') + 1.1 * egoNeg('AC') + 0.4 * egoNeg('A') + 0.4 * okVal('U-'));
  const eiDen = 1.3 + 0.5 + 0.6 + 0.9 + 0.4 + 1.4 + 1.1 + 0.4 + 0.4;

  const snNum =
    1.2 * egoPos('A') +
    1.0 * egoNeg('A') +
    0.9 * egoPos('CP') +
    0.6 * egoNeg('CP') +
    0.5 * egoPos('AC') -
    (2.2 * egoPos('FC') + 1.0 * egoNeg('FC') + 0.6 * okVal('I+') + 0.4 * okVal('U+'));
  const snDen = 1.2 + 1.0 + 0.9 + 0.6 + 0.5 + 2.2 + 1.0 + 0.6 + 0.4;

  const tfNum =
    1.4 * egoPos('A') +
    1.6 * egoNeg('A') +
    0.9 * egoNeg('CP') +
    0.8 * okVal('U-') -
    (1.8 * egoPos('NP') + 1.1 * egoNeg('NP') + 1.0 * okVal('U+') + 0.6 * egoPos('AC'));
  const tfDen = 1.4 + 1.6 + 0.9 + 0.8 + 1.8 + 1.1 + 1.0 + 0.6;

  const jpNum =
    1.4 * egoPos('CP') +
    0.7 * egoNeg('CP') +
    1.3 * egoPos('A') +
    0.9 * egoNeg('A') +
    0.5 * okVal('U-') -
    (2.2 * egoNeg('FC') + 1.1 * egoPos('FC') + 0.7 * okVal('I-') + 0.5 * okVal('U+'));
  const jpDen = 1.4 + 0.7 + 1.3 + 0.9 + 0.5 + 2.2 + 1.1 + 0.7 + 0.5;

  return finalizeEstimate(
    [
      buildAxisResult('EI', eiNum / eiDen),
      buildAxisResult('SN', snNum / snDen),
      buildAxisResult('TF', tfNum / tfDen),
      buildAxisResult('JP', jpNum / jpDen),
    ],
    'subscales14',
  );
}

/** 리포트에 99문항 직접 추정치가 있으면 우선 사용하고, 없으면 14개 세부 척도로 자동 산출 */
export function resolveEgoOkMbtiEstimate(report: EgoOkReport): EgoOkMbtiEstimate {
  if (report.mbtiEstimate && report.mbtiEstimate.axes?.length === 4) {
    return report.mbtiEstimate;
  }
  return estimateMbtiFromEgoOkReport(report);
}
