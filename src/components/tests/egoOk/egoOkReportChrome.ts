/** 상담사용 이고-오케이 리포트 — 탭·패널 공통 크롬 */

/** 상·하 얇은 구분선 · 다크 네이비 바 */
export const EGO_OK_REPORT_TAB_BAR =
  'border-y border-white/[0.14] bg-[#0c111c]/92 shadow-[0_8px_32px_rgba(0,0,0,0.45)] backdrop-blur-xl';

/** 선택 탭 — 좌→우 은은한 하이라이트 그라데이션 */
export const EGO_OK_REPORT_TAB_ACTIVE =
  'border-2 border-white bg-gradient-to-r from-[#0a0e16] via-[#151d2e] to-[#2a3548]/85 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_0_24px_rgba(255,255,255,0.06)]';

/** 비선택 탭 */
export const EGO_OK_REPORT_TAB_IDLE =
  'border border-white/[0.14] bg-transparent text-slate-400 hover:border-white/30 hover:bg-white/[0.03] hover:text-slate-200';

/** 호버 프리뷰(마우스 오버) */
export const EGO_OK_REPORT_TAB_PREVIEW =
  'border border-white/45 bg-white/[0.06] text-slate-100 shadow-[0_0_16px_rgba(255,255,255,0.04)]';

/** 바깥 사각 테두리 없음 */
export const EGO_OK_REPORT_PANEL_OUTER =
  'overflow-hidden rounded-xl bg-gradient-to-b from-[#363d48]/98 via-[#2D323B] to-[#252a32] shadow-[0_8px_32px_rgba(0,0,0,0.38)] ring-1 ring-white/[0.06]';

/** 탭과 동일 그라데이션만 — ring·shadow 없음 (상담 순서 상세 1차 블록 등) */
export const EGO_OK_REPORT_PANEL_FILL =
  'overflow-hidden rounded-xl bg-gradient-to-b from-[#363d48]/98 via-[#2D323B] to-[#252a32]';

export const EGO_OK_REPORT_PANEL_SCROLL =
  'ego-ok-report-panel-scroll bg-[radial-gradient(ellipse_120%_80%_at_50%_0%,rgba(255,255,255,0.055),transparent_55%)]';
