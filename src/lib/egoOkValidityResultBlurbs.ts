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

/** 구버전 접두(내담자·상담사 / 안내·결과…) 제거 */
export function sanitizeValiditySupplementaryBlurb(line: string): string {
  return line
    .replace(/^(?:안내|결과|요약|참고)\s*·\s*/u, '')
    .replace(/^(?:내담자|상담사)\s*—\s*/u, '')
    .replace(/\s+\(\d+\)\s*$/u, '')
    .trim();
}

/** 동일 검사(동일 지문) → 동일 문장. 지표마다 다른 문장. */
export function validityScaleSupplementaryBlurb(
  scaleId: ValidityScaleId,
  validity: EgoOkValidityProfile,
): string {
  const status = validity[scaleId].status as ValidityScaleStatus;
  const pool = POOLS[status];
  const fp = validity.responseFingerprint || validityAssignmentFingerprint(validity);
  const seed = hash32(`${fp}|validity-blurb-v1|${scaleId}`);
  return sanitizeValiditySupplementaryBlurb(pool[seed % pool.length] ?? pool[0]);
}

export const VALIDITY_STATUS_BLURB_COUNT = 100;