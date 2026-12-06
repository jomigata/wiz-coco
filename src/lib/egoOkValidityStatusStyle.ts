import type { ValidityScaleStatus, ValidityTraffic } from '@/lib/egoOkValidity';

/** 지표별 판정 뱃지 (다크 리포트) — 주의=노란 배경, 무효=붉은 배경 */
export function egoOkValidityStatusPillClass(status: ValidityScaleStatus): string {
  if (status === 'normal') {
    return 'bg-emerald-500/25 text-emerald-100 ring-emerald-400/40';
  }
  if (status === 'caution') {
    return 'bg-yellow-400 text-yellow-950 ring-yellow-300/80';
  }
  return 'bg-red-500 text-white ring-red-400/80';
}

/** 요약 카드·도넛 등 (밝은 배경) */
export function egoOkValidityStatusBadgeClass(status: ValidityScaleStatus): string {
  if (status === 'normal') {
    return 'bg-emerald-50 text-emerald-800 ring-emerald-200';
  }
  if (status === 'caution') {
    return 'bg-yellow-400 text-yellow-950 ring-yellow-500/50';
  }
  return 'bg-red-500 text-white ring-red-400/50';
}

/** 종합 판정 뱃지 (요약 상단) */
export function egoOkValidityOverallBadgeClass(overall: ValidityTraffic | undefined): string {
  if (overall === 'invalid') return egoOkValidityStatusBadgeClass('invalid');
  if (overall === 'caution') return egoOkValidityStatusBadgeClass('caution');
  return egoOkValidityStatusBadgeClass('normal');
}

/** 판정 강조 텍스트 (%, 판정 안내 아이콘) */
export function egoOkValidityJudgmentAccentClass(
  kind: ValidityScaleStatus | ValidityTraffic | 'retest',
): string {
  if (kind === 'normal') return 'text-emerald-400';
  if (kind === 'caution') return 'text-yellow-400';
  if (kind === 'invalid') return 'text-red-400';
  return 'text-slate-400';
}