import blurbData from '../../docs/internal-materials/ego-ok/validity-status-blurbs.json';
import type { ValidityScaleId } from '@/lib/egoOkValidityDisplay';
import type { EgoOkValidityProfile, ValidityScaleStatus } from '@/lib/egoOkValidity';
import { hash32, validityAssignmentFingerprint } from '@/lib/egoOkValidityAssignment';

type BlurbPools = {
  v: number;
  normal: string[];
  caution: string[];
  invalid: string[];
};

const POOLS = blurbData as BlurbPools;

/** 구버전 접두·괄호 번호 정리 */
export function sanitizeValidityResultLine(line: string): string {
  return line
    .replace(/^(?:안내|결과|요약|참고)\s*·\s*/, '')
    .replace(/^(?:내담자|상담사)\s*—\s*/, '')
    .replace(/\s+\(\d+\)\s*$/, '')
    .trim();
}

/** 이번 결과 첫 줄 본문 — 판정별 100문장 풀, 동일 검사·지표마다 고정 */
export function validityScaleResultDetail(
  scaleId: ValidityScaleId,
  validity: EgoOkValidityProfile,
): string {
  const status = validity[scaleId].status as ValidityScaleStatus;
  const pool = POOLS[status];
  const fp = validity.responseFingerprint || validityAssignmentFingerprint(validity);
  const seed = hash32(`${fp}|validity-result-line-v2|${scaleId}`);
  return sanitizeValidityResultLine(pool[seed % pool.length] ?? pool[0]);
}

export const VALIDITY_STATUS_RESULT_LINE_COUNT = 100;