import type { CSSProperties } from 'react';

export const EGO_OK_READING_FONT_PX = 18;
export const EGO_OK_READING_FONT_PX_SM = 19;

const FONT_STACK =
  "var(--font-noto-sans-kr), 'Noto Sans KR', 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif";

/** 검사 문항 본문 — 다크 배경 가독성 (자간·어간·줄높이) */
export function egoOkReadingTextStyle(fontSizePx = EGO_OK_READING_FONT_PX): CSSProperties {
  return {
    fontFamily: FONT_STACK,
    fontSize: `${fontSizePx}px`,
    fontWeight: 400,
    lineHeight: 1.82,
    letterSpacing: '0.018em',
    wordSpacing: '0.06em',
    fontSynthesis: 'none',
    textShadow: '0 0.5px 1px rgba(0, 0, 0, 0.35), 0 1px 2px rgba(0, 0, 0, 0.2)',
    WebkitFontSmoothing: 'antialiased',
    MozOsxFontSmoothing: 'grayscale',
    textRendering: 'optimizeLegibility',
    wordBreak: 'keep-all',
    overflowWrap: 'normal',
    textWrap: 'pretty',
  };
}

export const EGO_OK_READING_WRAPPER_CLASS =
  'mx-auto w-full max-w-[min(100%,38rem)] font-sans text-slate-50';

export const EGO_OK_READING_LINE_CLASS =
  'w-full break-keep text-pretty [word-spacing:0.06em]';