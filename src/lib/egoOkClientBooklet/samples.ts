import type { ClientBookletProfile } from '@/lib/egoOkClientBooklet/types';

/** 정상 유효 — 다섯 목소리가 크게 치우치지 않은 프로파일 */
export const STEADY_CLIENT_PROFILE: ClientBookletProfile = {
  id: 'steady',
  sourceLabel: '샘플 · 안정',
  clientName: '김하늘',
  reportDate: '2026-12-09',
  validity: {
    overall: 'normal',
    imc: 'normal',
    lie: 'normal',
    infreq: 'normal',
    vrin: 'normal',
  },
  scales: [
    { id: 'CP', raw: 28 },
    { id: 'NP', raw: 34 },
    { id: 'A', raw: 31 },
    { id: 'FC', raw: 26 },
    { id: 'AC', raw: 22 },
  ],
  ok: {
    selfPlus: 33,
    selfMinus: 18,
    otherPlus: 30,
    otherMinus: 20,
    position: '자기긍정 · 타인긍정',
  },
};

/** 주의 — 바람직성·일관성이 기울고 비판·순응이 큰 프로파일 */
export const GUARDED_CLIENT_PROFILE: ClientBookletProfile = {
  id: 'guarded',
  sourceLabel: '샘플 · 주의',
  clientName: '이서준',
  reportDate: '2026-12-09',
  validity: {
    overall: 'caution',
    imc: 'caution',
    lie: 'caution',
    infreq: 'normal',
    vrin: 'caution',
  },
  scales: [
    { id: 'CP', raw: 38 },
    { id: 'NP', raw: 18 },
    { id: 'A', raw: 24 },
    { id: 'FC', raw: 16 },
    { id: 'AC', raw: 36 },
  ],
  ok: {
    selfPlus: 40,
    selfMinus: 12,
    otherPlus: 14,
    otherMinus: 35,
    position: '자기긍정 · 타인부정',
  },
};

export const CLIENT_BOOKLET_SAMPLES = [STEADY_CLIENT_PROFILE, GUARDED_CLIENT_PROFILE] as const;
