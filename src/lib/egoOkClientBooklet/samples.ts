import type { ClientBookletProfile } from '@/lib/egoOkClientBooklet/types';

/** 정상 유효 — 다섯 목소리가 크게 치우치지 않은 프로파일 */
export const STEADY_CLIENT_PROFILE: ClientBookletProfile = {
  id: 'steady',
  sourceLabel: '샘플 · 안정',
  clientName: '김하늘',
  reportDate: '2026-12-09',
  birthYear: 1994,
  gender: '여성',
  validity: {
    overall: 'normal',
    imc: 'normal',
    lie: 'normal',
    infreq: 'normal',
    vrin: 'normal',
    lieScore: 6,
    infreqScore: 4,
    vrinMismatch: 0,
  },
  scales: [
    { id: 'CP', raw: 28, positive: 16, negative: 12, level: 'B' },
    { id: 'NP', raw: 34, positive: 22, negative: 12, level: 'A' },
    { id: 'A', raw: 31, positive: 17, negative: 14, level: 'B' },
    { id: 'FC', raw: 26, positive: 14, negative: 12, level: 'B' },
    { id: 'AC', raw: 22, positive: 10, negative: 12, level: 'C' },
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
  birthYear: 1986,
  gender: '남성',
  validity: {
    overall: 'caution',
    imc: 'caution',
    lie: 'caution',
    infreq: 'normal',
    vrin: 'caution',
    lieScore: 12,
    infreqScore: 6,
    vrinMismatch: 2,
  },
  scales: [
    { id: 'CP', raw: 38, positive: 14, negative: 24, level: 'A' },
    { id: 'NP', raw: 18, positive: 8, negative: 10, level: 'C' },
    { id: 'A', raw: 24, positive: 12, negative: 12, level: 'B' },
    { id: 'FC', raw: 16, positive: 6, negative: 10, level: 'C' },
    { id: 'AC', raw: 36, positive: 12, negative: 24, level: 'A' },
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
