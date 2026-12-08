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

/** 동일 검사(동일 지문) → 동일 문장. 지표마다 다른 문장. */
export function validityScaleSupplementaryBlurb(
  scaleId: ValidityScaleId,
  validity: EgoOkValidityProfile,
): string {
  const status = validity[scaleId].status as ValidityScaleStatus;
  const pool = POOLS[status];
  const fp = validity.responseFingerprint || validityAssignmentFingerprint(validity);
  const seed = hash32(`${fp}|validity-blurb-v1|${scaleId}`);
  return pool[seed % pool.length] ?? pool[0];
}

export const VALIDITY_STATUS_BLURB_COUNT = 100;