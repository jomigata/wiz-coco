/** 인생태도 좌표 원호 채움 · 우측 강도 막대 — 자기(핑크) */
export const LIFE_POSITION_CHART_SELF_FILL = '#f472b6';
/** 타인(U) 축 — 녹색 */
export const LIFE_POSITION_CHART_OTHER_FILL = '#4ade80';

/** 자기·타인 적용 막대 트랙 배경 */
export const LIFE_POSITION_INTENSITY_BAR_TRACK_BG = '#ffffff';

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

/** 긍정·부정 차이(%)·원형 강도 — 왼쪽(균형)→오른쪽(몰입) 밝은→짙은 회색 */
export const LIFE_POSITION_GAP_TIER_TRACK_BG = [
  '#e8edf3',
  '#d4dbe4',
  '#b8c4d0',
  '#a3b2bf',
] as const;

/** 구간·라벨 공통 — 검정 (배경 대비·흰 stroke는 UI에서 선택 적용) */
export const LIFE_POSITION_GAP_TIER_LABEL_TEXT = '#0f172a';