import type { Transition, Variants } from 'framer-motion';

/**
 * 문항 전환 스타일 — 테스트 롤아웃 순서(뒤→앞):
 * 1) vertical-card  2) fade-hint  3) instant-progress  4) crossfade-scale
 * URL: ?qTransition=vertical-card|fade-hint|instant-progress|crossfade-scale
 */
export type QuestionTransitionStyleId =
  | 'vertical-card'
  | 'fade-hint'
  | 'instant-progress'
  | 'crossfade-scale';

export const QUESTION_TRANSITION_ROLLOUT_ORDER: QuestionTransitionStyleId[] = [
  'vertical-card',
  'fade-hint',
  'instant-progress',
  'crossfade-scale',
];

/** 프로덕션 기본: 세로 카드 슬라이드 (다음 장 넘기기) */
export const ACTIVE_QUESTION_TRANSITION_STYLE: QuestionTransitionStyleId = 'vertical-card';

const STYLE_IDS = new Set<string>(QUESTION_TRANSITION_ROLLOUT_ORDER);

export function isQuestionTransitionStyleId(
  value: string | null | undefined,
): value is QuestionTransitionStyleId {
  return value != null && STYLE_IDS.has(value);
}

export function resolveQuestionTransitionStyle(
  urlOverride: string | null,
  prefersReducedMotion: boolean,
): QuestionTransitionStyleId {
  if (prefersReducedMotion) return 'instant-progress';
  if (isQuestionTransitionStyleId(urlOverride)) return urlOverride;
  return ACTIVE_QUESTION_TRANSITION_STYLE;
}

const EXIT_EASE: [number, number, number, number] = [0, 0, 0.2, 1];
const ENTER_EASE: [number, number, number, number] = [0.4, 0, 1, 1];

function enterTransition(duration: number, delay = 0): Transition {
  return {
    duration,
    ease: ENTER_EASE,
    delay,
  };
}

function exitTransition(duration: number): Transition {
  return {
    duration,
    ease: EXIT_EASE,
  };
}

/** ease-in — 천천히 시작, 끝으로 갈수록 빠름 (퇴장·등장 공통) */
const VERTICAL_EASE_IN: [number, number, number, number] = [0.4, 0, 1, 1];

function verticalEaseInTransition(duration: number, delay = 0): Transition {
  return {
    duration,
    ease: VERTICAL_EASE_IN,
    delay,
  };
}

/**
 * 세로 카드 슬라이드 — 다음 장 넘기기
 * 다음: 퇴장 위(−100%), 등장 아래(+100%). 이전은 반대.
 * opacity + scale 0.5↔1, ease-in
 */
function variantsVerticalCard(): Variants {
  const slideOffset = '100%' as const;
  const enterDur = 0.45;
  const exitDur = 0.4;
  const enterDelay = exitDur * 0.1;
  const miniScale = 0.5;
  return {
    enter: (dir: number) => ({
      y: dir >= 0 ? slideOffset : `-${slideOffset}`,
      opacity: 0,
      scale: miniScale,
    }),
    center: {
      y: 0,
      opacity: 1,
      scale: 1,
      transition: {
        y: verticalEaseInTransition(enterDur, enterDelay),
        opacity: verticalEaseInTransition(enterDur, enterDelay),
        scale: verticalEaseInTransition(enterDur, enterDelay),
      },
    },
    exit: (dir: number) => ({
      y: dir >= 0 ? `-${slideOffset}` : slideOffset,
      opacity: 0,
      scale: miniScale,
      transition: {
        y: verticalEaseInTransition(exitDur),
        opacity: verticalEaseInTransition(exitDur),
        scale: verticalEaseInTransition(exitDur),
      },
    }),
  };
}

/** 페이드 + 짧은 방향 힌트: ±10px, scale 0.99 */
function variantsFadeHint(): Variants {
  const slidePx = 10;
  const enterDur = 0.4;
  const exitDur = 0.34;
  const enterDelay = 0.04;
  return {
    enter: (dir: number) => ({
      y: dir >= 0 ? slidePx : -slidePx,
      opacity: 0,
      scale: 0.99,
    }),
    center: {
      y: 0,
      opacity: 1,
      scale: 1,
      transition: {
        y: enterTransition(enterDur, enterDelay),
        opacity: enterTransition(enterDur, enterDelay),
        scale: enterTransition(enterDur, enterDelay),
      },
    },
    exit: (dir: number) => ({
      y: dir >= 0 ? -slidePx : slidePx,
      opacity: 0,
      scale: 0.99,
      transition: {
        y: exitTransition(exitDur),
        opacity: exitTransition(exitDur),
        scale: exitTransition(exitDur),
      },
    }),
  };
}

/** 즉시 전환 — opacity만, 0.12s (진행률 UI는 컴포넌트에서 펄스) */
function variantsInstantProgress(): Variants {
  const dur = 0.12;
  return {
    enter: () => ({
      y: 0,
      opacity: 0,
      scale: 1,
    }),
    center: {
      y: 0,
      opacity: 1,
      scale: 1,
      transition: {
        opacity: enterTransition(dur, 0),
      },
    },
    exit: () => ({
      y: 0,
      opacity: 0,
      scale: 1,
      transition: {
        opacity: exitTransition(dur),
      },
    }),
  };
}

/**
 * 크로스페이드 + 미세 스케일 — 부드러운 교체
 * 위치 고정(x/y=0). 등장 opacity 0→1 · scale 0.98→1, 퇴장 opacity 1→0 · scale 1→0.96
 */
function variantsCrossfadeScale(): Variants {
  const enterDur = 0.4;
  const exitDur = 0.34;
  const enterDelay = exitDur * 0.1;
  return {
    enter: () => ({
      x: 0,
      y: 0,
      opacity: 0,
      scale: 0.98,
    }),
    center: {
      x: 0,
      y: 0,
      opacity: 1,
      scale: 1,
      transition: {
        opacity: enterTransition(enterDur, enterDelay),
        scale: enterTransition(enterDur, enterDelay),
      },
    },
    exit: () => ({
      x: 0,
      y: 0,
      opacity: 0,
      scale: 0.96,
      transition: {
        opacity: exitTransition(exitDur),
        scale: exitTransition(exitDur),
      },
    }),
  };
}

export function buildQuestionTextVariants(style: QuestionTransitionStyleId): Variants {
  switch (style) {
    case 'fade-hint':
      return variantsFadeHint();
    case 'instant-progress':
      return variantsInstantProgress();
    case 'crossfade-scale':
      return variantsCrossfadeScale();
    case 'vertical-card':
    default:
      return variantsVerticalCard();
  }
}

export const QUESTION_TRANSITION_STYLE_LABELS: Record<QuestionTransitionStyleId, string> = {
  'vertical-card': '세로 카드 슬라이드 (완화)',
  'fade-hint': '페이드 + 짧은 방향 힌트',
  'instant-progress': '즉시 전환 + 진행률',
  'crossfade-scale': '크로스페이드 + 미세 스케일',
};