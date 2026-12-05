import {
  PLUS243_EXPONENT_AXIS_MINUS_COLOR,
  PLUS243_EXPONENT_AXIS_PLUS_COLOR,
  PLUS243_EXPONENT_DISPLAY_EM_CLASS,
} from '@/lib/egogram243Plus';

/** 리포트·검사 결과 UI — 우측 상단 지수, 그래프 라벨과 동일 색·크기 */
export function plus243ReportExponentOptions(position: 'superscript' | 'middle' = 'superscript') {
  return {
    exponentPlusColor: PLUS243_EXPONENT_AXIS_PLUS_COLOR,
    exponentMinusColor: PLUS243_EXPONENT_AXIS_MINUS_COLOR,
    exponentEmClass: PLUS243_EXPONENT_DISPLAY_EM_CLASS,
    exponentPosition: position,
  } as const;
}