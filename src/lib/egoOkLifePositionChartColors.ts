/** 인생태도 좌표 — 자기(I) 축 막대·원 채움 (밝은→짙은 핑크) */
export const LIFE_POSITION_SELF_TIER_FILL = [
  '#fce7f3',
  '#f9a8d4',
  '#f472b6',
  '#db2777',
] as const;

/** 타인(U) 축 막대·원 채움 (밝은→짙은 녹색) */
export const LIFE_POSITION_OTHER_TIER_FILL = [
  '#dcfce7',
  '#86efac',
  '#4ade80',
  '#16a34a',
] as const;

/** @deprecated 단색 채움 — tier 배열 사용 권장 */
export const LIFE_POSITION_CHART_SELF_FILL = LIFE_POSITION_SELF_TIER_FILL[2];
/** @deprecated 단색 채움 — tier 배열 사용 권장 */
export const LIFE_POSITION_CHART_OTHER_FILL = LIFE_POSITION_OTHER_TIER_FILL[2];

/** 좌표 결과 극 라벨 — `타인긍정`·`자기긍정` */
export const LIFE_POSITION_POLE_LABEL_POSITIVE = '#2563eb';
/** 좌표·막대 극 라벨/값 — 부정 */
export const LIFE_POSITION_POLE_LABEL_NEGATIVE = '#b91c1c';

/** 우측 막대 안 %·수치 — 긍정 쪽 */
export const LIFE_POSITION_BAR_VALUE_POSITIVE = '#15803d';
/** 우측 막대 안 %·수치 — 부정 쪽 */
export const LIFE_POSITION_BAR_VALUE_NEGATIVE = '#b91c1c';

/** 막대 아래 구간 설명 (`한방향으로 몰입` 등) */
export const LIFE_POSITION_BAND_CAPTION_CLASS = 'text-slate-900';
export const LIFE_POSITION_TIER_CAPTION_CLASS = 'text-slate-800';

/** 긍정·부정 차이(%) 범례·원형·막대 트랙 — 왼쪽(균형)→오른쪽(몰입) 밝은→짙은 회색 */
export const LIFE_POSITION_GAP_TIER_TRACK_BG = [
  '#e8edf3',
  '#d4dbe4',
  '#a8b4c4',
  '#92a0b0',
] as const;

/** 범례 %·라벨 — 검정 계열 (배경 대비 가독) */
export const LIFE_POSITION_GAP_TIER_TEXT = '#0f172a';