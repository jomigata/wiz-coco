import type { EgoOkValidityProfile } from '@/lib/egoOkValidity';

export function hash32(input: string): number {
  let h = 2_166_136_261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 1_677_761_9);
  }
  return h >>> 0;
}

/** 퍼센트·부가 문장 시드 — 동일 채점 결과면 동일 값 */
export function validityAssignmentFingerprint(validity: EgoOkValidityProfile): string {
  return [
    validity.overall,
    validity.imc.failCount,
    validity.imc.status,
    validity.lie.raw,
    validity.lie.status,
    validity.infreq.raw,
    validity.infreq.status,
    validity.vrin.mismatchPairs,
    validity.vrin.status,
    validity.vrin.mismatchThemes?.length ?? 0,
  ].join(':');
}